import { Brain, Clapperboard, FlaskConical, Globe, Landmark, Trophy } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type CategoryId =
  | 'general'
  | 'science'
  | 'history'
  | 'geography'
  | 'movies-tv'
  | 'sports'

export type Category = {
  id: CategoryId
  name: string
  blurb: string
  icon: LucideIcon
}

export const CATEGORIES: Category[] = [
  { id: 'general', name: 'General Knowledge', blurb: 'A bit of everything, from animals to everyday facts.', icon: Brain },
  { id: 'science', name: 'Science', blurb: 'Atoms, planets, cells and the laws that run them.', icon: FlaskConical },
  { id: 'history', name: 'History', blurb: 'Empires, revolutions and the moments that changed the world.', icon: Landmark },
  { id: 'geography', name: 'Geography', blurb: 'Capitals, rivers, mountains and far-off places.', icon: Globe },
  { id: 'movies-tv', name: 'Movies & TV', blurb: 'Blockbusters, binge-worthy shows and famous lines.', icon: Clapperboard },
  { id: 'sports', name: 'Sports', blurb: 'Rules, records and the athletes behind them.', icon: Trophy },
]

export function getCategory(id: string | undefined): Category | undefined {
  return CATEGORIES.find((c) => c.id === id)
}
