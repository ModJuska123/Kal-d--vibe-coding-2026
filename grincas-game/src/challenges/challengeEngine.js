import { DAILY_CHALLENGES } from './dailyChallenges.js'

export function applyChallengeProgress(progress, metric, amount = 1) {
  const next = { ...progress }
  const newlyCompleted = []

  for (const challenge of DAILY_CHALLENGES) {
    if (challenge.metric !== metric || next[challenge.id]?.completed) continue
    const current = next[challenge.id]?.progress ?? 0
    const value = Math.min(challenge.goal, current + amount)
    const completed = value >= challenge.goal
    next[challenge.id] = { progress: value, completed }
    if (completed) newlyCompleted.push(challenge)
  }

  return { progress: next, newlyCompleted }
}

export function getChallengeList(progress) {
  return DAILY_CHALLENGES.map((challenge) => ({
    ...challenge,
    progress: progress[challenge.id]?.progress ?? 0,
    completed: progress[challenge.id]?.completed ?? false,
  }))
}

export function countCompletedChallenges(progress) {
  return DAILY_CHALLENGES.filter((challenge) => progress[challenge.id]?.completed).length
}
