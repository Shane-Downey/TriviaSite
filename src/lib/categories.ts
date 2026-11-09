import { Brain, Clapperboard, FlaskConical, Globe, Landmark, Trophy } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type CategoryId =
  | 'science'
  | 'history'
  | 'geography'
  | 'movies-tv'
  | 'sports'

export type CategorySelection = CategoryId | 'all'

export type Category = {
  id: CategorySelection
  name: string
  blurb: string
  icon: LucideIcon
}

export const CATEGORIES: Category[] = [
  { id: 'science', name: 'Science', blurb: 'Atoms, planets, cells and the laws that run them.', icon: FlaskConical },
  { id: 'history', name: 'History', blurb: 'Empires, revolutions and the moments that changed the world.', icon: Landmark },
  { id: 'geography', name: 'Geography', blurb: 'Capitals, rivers, mountains and far-off places.', icon: Globe },
  { id: 'movies-tv', name: 'Movies & TV', blurb: 'Blockbusters, binge-worthy shows and famous lines.', icon: Clapperboard },
  { id: 'sports', name: 'Sports', blurb: 'Rules, records and the athletes behind them.', icon: Trophy },
]

export const PLAY_CATEGORIES: Category[] = [
  { id: 'all', name: 'All Categories', blurb: 'A mixed draw from every topic.', icon: Brain },
  ...CATEGORIES,
]

export function getCategory(id: string | undefined): Category | undefined {
  return PLAY_CATEGORIES.find((c) => c.id === id)
}
