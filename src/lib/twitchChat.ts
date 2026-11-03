/**
 * Minimal read-only Twitch chat client.
 *
 * Connects anonymously to Twitch IRC over a websocket (no OAuth, no backend):
 *   NICK justinfan<digits>, PASS SCHMOOPIIE, CAP REQ tags + commands, JOIN #channel.
 * It answers PING, reconnects with exponential backoff, and exposes parsed PRIVMSGs.
 * It can never send chat messages.
 */

export const TWITCH_IRC_URL = 'wss://irc-ws.chat.twitch.tv:443'

export type ChatStatus = 'connecting' | 'connected' | 'disconnected'

export type ChatMessage = {
  /** Stable Twitch user id (falls back to the login name if the tag is missing). */
  userId: string
  /** Lowercase login name. */
  login: string
  displayName: string
  text: string
  tags: Record<string, string>
}

export type IrcLine = {
  tags: Record<string, string>
  /** Source, without the leading colon (e.g. "nick!nick@nick.tmi.twitch.tv"). */
  prefix: string
  command: string
  params: string[]
  /** Text after the first " :" (the chat message for PRIVMSG). */
  trailing: string | null
}

const CHANNEL_RE = /^[a-z0-9_]{3,25}$/i

/** Strips "#", "@", spaces and a pasted twitch.tv URL, and lowercases. */
export function normalizeChannel(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\/(www\.)?twitch\.tv\//i, '')
    .replace(/[/?#].*$/, '')
    .replace(/^[#@]+/, '')
    .toLowerCase()
}

/** Twitch logins: letters, numbers and underscore, 3 to 25 characters. */
export function isValidChannel(name: string): boolean {
  return CHANNEL_RE.test(name)
}

const TAG_UNESCAPES: Record<string, string> = { ':': ';', s: ' ', r: '\r', n: '\n', '\\': '\\' }

function unescapeTag(value: string): string {
  return value.replace(/\\([:srn\\])/g, (_, c: string) => TAG_UNESCAPES[c] ?? c)
}

/** Parses one IRC line (without the trailing CRLF). Returns null for empty or malformed lines. */
export function parseIrcLine(raw: string): IrcLine | null {
  let rest = raw.replace(/[\r\n]+$/, '')
  if (!rest) return null

  const tags: Record<string, string> = {}
  if (rest.startsWith('@')) {
    const end = rest.indexOf(' ')
    if (end === -1) return null
    for (const pair of rest.slice(1, end).split(';')) {
      const eq = pair.indexOf('=')
      if (eq === -1) tags[pair] = ''
      else tags[pair.slice(0, eq)] = unescapeTag(pair.slice(eq + 1))
    }
    rest = rest.slice(end + 1).replace(/^ +/, '')
  }

  let prefix = ''
  if (rest.startsWith(':')) {
    const end = rest.indexOf(' ')
    if (end === -1) return null
    prefix = rest.slice(1, end)
    rest = rest.slice(end + 1).replace(/^ +/, '')
  }

  let trailing: string | null = null
  const trailingAt = rest.indexOf(' :')
  if (trailingAt !== -1) {
    trailing = rest.slice(trailingAt + 2)
    rest = rest.slice(0, trailingAt)
  } else if (rest.startsWith(':')) {
    trailing = rest.slice(1)
    rest = ''
  }

  const parts = rest.split(' ').filter(Boolean)
  const command = parts.shift()
  if (!command) return null
  return { tags, prefix, command, params: parts, trailing }
}

/** Turns a parsed PRIVMSG line into a ChatMessage (null for any other command). */
export function toChatMessage(line: IrcLine): ChatMessage | null {
  if (line.command !== 'PRIVMSG' || line.trailing === null) return null
  const login = (line.prefix.split('!')[0] ?? '').toLowerCase()
  const userId = line.tags['user-id'] || login
  if (!userId) return null
  let text = line.trailing
  // "/me" actions arrive as \x01ACTION text\x01.
  const action = /^\x01ACTION (.*?)\x01?$/.exec(text)
  if (action) text = action[1]
  return {
    userId,
    login,
    displayName: line.tags['display-name'] || login,
    text,
    tags: line.tags,
  }
}

export type TwitchChat = {
  readonly channel: string
  readonly status: ChatStatus
  /** Subscribe to chat messages. Returns an unsubscribe function. */
  onMessage(cb: (msg: ChatMessage) => void): () => void
  /** Subscribe to connection status changes (called immediately with the current status). */
  onStatus(cb: (status: ChatStatus) => void): () => void
  close(): void
}

const MIN_BACKOFF_MS = 1000
const MAX_BACKOFF_MS = 30_000
/** If we hear nothing at all for this long (Twitch pings every ~5 min), assume the socket is dead. */
const STALE_MS = 6 * 60 * 1000

export function createTwitchChat(channelInput: string): TwitchChat {
  const channel = normalizeChannel(channelInput)
  const messageHandlers = new Set<(msg: ChatMessage) => void>()
  const statusHandlers = new Set<(status: ChatStatus) => void>()

  let status: ChatStatus = 'connecting'
  let ws: WebSocket | null = null
  let closed = false
  let attempt = 0
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined
  let staleTimer: ReturnType<typeof setTimeout> | undefined

  function setStatus(next: ChatStatus) {
    if (status === next) return
    status = next
    statusHandlers.forEach((cb) => cb(next))
  }

  function armStaleTimer(socket: WebSocket) {
    clearTimeout(staleTimer)
    staleTimer = setTimeout(() => {
      if (ws === socket) socket.close()
    }, STALE_MS)
  }

  function scheduleReconnect() {
    if (closed) return
    clearTimeout(reconnectTimer)
    const base = Math.min(MAX_BACKOFF_MS, MIN_BACKOFF_MS * 2 ** attempt)
    const delay = base / 2 + Math.random() * (base / 2) // jitter
    attempt++
    reconnectTimer = setTimeout(connect, delay)
  }

  function connect() {
    if (closed || typeof WebSocket === 'undefined') return
    setStatus('connecting')
    let socket: WebSocket
    try {
      socket = new WebSocket(TWITCH_IRC_URL)
    } catch {
      setStatus('disconnected')
      scheduleReconnect()
      return
    }
    ws = socket

    socket.onopen = () => {
      const nick = `justinfan${Math.floor(10000 + Math.random() * 89999)}`
      socket.send('CAP REQ :twitch.tv/tags twitch.tv/commands')
      socket.send('PASS SCHMOOPIIE')
      socket.send(`NICK ${nick}`)
      socket.send(`JOIN #${channel}`)
      armStaleTimer(socket)
    }

    socket.onmessage = (event) => {
      if (ws !== socket) return
      armStaleTimer(socket)
      const data = typeof event.data === 'string' ? event.data : ''
      for (const raw of data.split('\r\n')) {
        const line = parseIrcLine(raw)
        if (!line) continue
        switch (line.command) {
          case 'PING':
            socket.send(`PONG :${line.trailing ?? 'tmi.twitch.tv'}`)
            break
          case 'JOIN':
          case '366': // end of NAMES: the join completed
            attempt = 0
            setStatus('connected')
            break
          case 'RECONNECT':
            // Twitch asks us to reconnect; the close handler will back off and retry.
            socket.close()
            break
          case 'PRIVMSG': {
            const msg = toChatMessage(line)
            if (msg) messageHandlers.forEach((cb) => cb(msg))
            break
          }
          default:
            break
        }
      }
    }

    socket.onerror = () => {
      // A close event always follows; reconnect is handled there.
    }

    socket.onclose = () => {
      if (ws !== socket) return
      clearTimeout(staleTimer)
      ws = null
      if (closed) return
      setStatus('disconnected')
      scheduleReconnect()
    }
  }

  connect()

  return {
    channel,
    get status() {
      return status
    },
    onMessage(cb) {
      messageHandlers.add(cb)
      return () => messageHandlers.delete(cb)
    },
    onStatus(cb) {
      statusHandlers.add(cb)
      cb(status)
      return () => statusHandlers.delete(cb)
    },
    close() {
      closed = true
      clearTimeout(reconnectTimer)
      clearTimeout(staleTimer)
      const socket = ws
      ws = null
      try {
        socket?.close()
      } catch {
        // already closed
      }
      statusHandlers.clear()
      messageHandlers.clear()
    },
  }
}
