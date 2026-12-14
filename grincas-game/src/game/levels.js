export const LEVELS = [
  { id: 1, name: 'Kalėdų miestelis', gifts: 8, seconds: 75, hazards: 1 },
  { id: 2, name: 'Snieguotas miškas', gifts: 10, seconds: 80, hazards: 1.15 },
  { id: 3, name: 'Grinčo kalnas', gifts: 12, seconds: 90, hazards: 1.3 },
]

export function getLevel(id) {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0]
}
