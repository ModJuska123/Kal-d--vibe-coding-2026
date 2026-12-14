export const ACHIEVEMENTS = [
  { id: 'gift-collector', title: 'Dovanų elfas', description: 'Surink 10 dovanų', icon: '🎁', goal: 10, stat: 'gifts' },
  { id: 'star-catcher', title: 'Žvaigždžių gaudytojas', description: 'Surink 50 žvaigždučių', icon: '⭐', goal: 50, stat: 'stars' },
  { id: 'challenge-master', title: 'Iššūkių meistras', description: 'Įveik 5 iššūkius', icon: '🏅', goal: 5, stat: 'challengesCompleted' },
  { id: 'christmas-saver', title: 'Kalėdų gelbėtojas', description: 'Išgelbėk Kalėdas ir įveik visus lygius', icon: '🎄', goal: 3, stat: 'levelsCompleted' },
  { id: 'candy-lover', title: 'Saldumynų mėgėjas', description: 'Surink 25 saldainius', icon: '🍬', goal: 25, stat: 'candies' },
  { id: 'high-score', title: 'Šiaurės ašigalio legenda', description: 'Surink 2 000 taškų viename žaidime', icon: '🏆', goal: 2000, stat: 'bestScore' },
]

export function getUnlockedAchievements(stats) {
  return ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    progress: Math.min(stats[achievement.stat] ?? 0, achievement.goal),
    unlocked: (stats[achievement.stat] ?? 0) >= achievement.goal,
  }))
}
