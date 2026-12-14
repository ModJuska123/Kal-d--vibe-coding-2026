import { useCallback, useEffect, useMemo, useState } from 'react'
import { getUnlockedAchievements } from '../game/achievements.js'
import { countCompletedChallenges } from '../challenges/challengeEngine.js'
import { applyChallengeProgress } from '../challenges/challengeEngine.js'

const STORAGE_KEY = 'issaugok-kaledas-progress-v1'

const initialProgress = {
  score: 0,
  bestScore: 0,
  gifts: 0,
  stars: 0,
  candies: 0,
  wins: 0,
  levelsCompleted: [],
  challenges: {},
  audioEnabled: false,
}

function readProgress() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return initialProgress
    const parsed = JSON.parse(stored)
    return {
      ...initialProgress,
      ...parsed,
      levelsCompleted: Array.isArray(parsed.levelsCompleted) ? parsed.levelsCompleted : [],
      challenges: parsed.challenges && typeof parsed.challenges === 'object' ? parsed.challenges : {},
    }
  } catch (error) {
    console.error('Nepavyko nuskaityti išsaugoto žaidimo progreso.', error)
    return initialProgress
  }
}

export default function useGameProgress() {
  const [progress, setProgress] = useState(readProgress)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch (error) {
      console.error('Nepavyko išsaugoti žaidimo progreso.', error)
    }
  }, [progress])

  const addChallengeProgress = useCallback((metric, amount = 1) => {
    setProgress((current) => {
      const result = applyChallengeProgress(current.challenges, metric, amount)
      const reward = result.newlyCompleted.reduce((sum, challenge) => sum + challenge.reward, 0)
      return {
        ...current,
        challenges: result.progress,
        score: current.score + reward,
      }
    })
  }, [])

  const recordRun = useCallback((run) => {
    setProgress((current) => ({
      ...current,
      bestScore: Math.max(current.bestScore, run.score),
      gifts: current.gifts + run.gifts,
      stars: current.stars + run.stars,
      candies: current.candies + run.candies,
      wins: current.wins + (run.won ? 1 : 0),
      score: current.score + run.score,
      levelsCompleted: run.won && !current.levelsCompleted.includes(run.levelId)
        ? [...current.levelsCompleted, run.levelId]
        : current.levelsCompleted,
    }))
  }, [])

  const toggleAudio = useCallback(() => {
    setProgress((current) => ({ ...current, audioEnabled: !current.audioEnabled }))
  }, [])

  const stats = useMemo(() => ({
    ...progress,
    challengesCompleted: countCompletedChallenges(progress.challenges),
    levelsCompleted: progress.levelsCompleted.length,
  }), [progress])

  return {
    progress,
    stats,
    achievements: getUnlockedAchievements(stats),
    addChallengeProgress,
    recordRun,
    toggleAudio,
  }
}
