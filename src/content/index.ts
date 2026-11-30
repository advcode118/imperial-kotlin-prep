import type { Drill, Lesson, Level, Week } from './schema'
import { weeks } from './weeks'

export { weeks }

export const liveWeeks = (): Week[] => weeks.filter((w) => w.content)

/** The week to feature: the first live week whose deadline is still ahead, or the latest live week. */
export function currentWeek(now: number = Date.now()): Week {
  const live = liveWeeks()
  return live.find((w) => w.dueAt && new Date(w.dueAt).getTime() > now) ?? live[live.length - 1]
}

export const getWeek = (id: string | undefined): Week | undefined => weeks.find((w) => w.id === id)

export const lessonsOf = (w: Week): Lesson[] => w.content?.groups.flatMap((g) => g.lessons) ?? []

export const drillsAt = (w: Week, level: Level): Drill[] =>
  w.content?.drills.filter((d) => d.level === level) ?? []

/** Site paths (without the leading '#'). */
export const paths = {
  home: () => '/',
  playground: () => '/playground',
  week: (w: string) => `/week/${w}`,
  lesson: (w: string, id: string) => `/week/${w}/lesson/${id}`,
  drills: (w: string) => `/week/${w}/drills`,
  level: (w: string, level: Level) => `/week/${w}/drills/${level}`,
  drill: (w: string, d: Drill) => `/week/${w}/drills/${d.level}?q=${d.id}`,
  prePpt: (w: string) => `/week/${w}/pre-ppt`,
  technique: (w: string) => `/week/${w}/technique`,
}
