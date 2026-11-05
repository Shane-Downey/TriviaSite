import { HeadContent, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import appCss from '../styles.css?url'
import { SiteFooter, SiteHeader } from '#/components/SiteChrome'
import { AuthProvider } from '#/lib/auth'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'myBusiness Trivia',
      },
      {
        name: 'description',
        content:
          'Play quick, colorful trivia in six categories. 10 questions, 20 seconds each, with streak bonuses and saved high scores.',
      },
      { name: 'theme-color', content: '#fffaf0' },
      { name: 'color-scheme', content: 'light' },
      { property: 'og:site_name', content: 'myBusiness Trivia' },
      { property: 'og:type', content: 'website' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Nunito:wght@400;600;700;800&display=swap',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  // The OBS overlay is a clean full-screen view with no site header or footer.
  const bare = useRouterState({ select: (s) => s.location.pathname.startsWith('/stream/overlay') })
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <AuthProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-card focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
          >
            Skip to content
          </a>
          <div className="flex min-h-dvh flex-col">
            {!bare && <SiteHeader />}
            <main id="main" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            {!bare && <SiteFooter />}
          </div>
        </AuthProvider>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
