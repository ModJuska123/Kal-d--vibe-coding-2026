export const BOARD = { width: 100, height: 100 }

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function randomPosition(avoid = []) {
  let position
  let attempts = 0
  do {
    position = { x: 8 + Math.random() * 84, y: 10 + Math.random() * 78 }
    attempts += 1
  } while (
    attempts < 25 &&
    avoid.some((point) => Math.hypot(point.x - position.x, point.y - position.y) < 13)
  )
  return position
}

export function movePlayer(position, direction, step = 2.4) {
  return {
    x: clamp(position.x + direction.x * step, 4, 96),
    y: clamp(position.y + direction.y * step, 7, 92),
  }
}

export function isTouching(a, b, distance = 7) {
  return Math.hypot(a.x - b.x, a.y - b.y) < distance
}

export function isInSlush(position, zones) {
  return zones.some((zone) => isTouching(position, zone, zone.radius))
}

export function getMovementStep(position, zones, normalStep = 1.5) {
  return isInSlush(position, zones) ? normalStep / 2 : normalStep
}

export function createCollectibles() {
  const firstGift = randomPosition([{ x: 15, y: 50 }])
  const firstStar = randomPosition([{ x: 15, y: 50 }, firstGift])
  return [
    { id: `gift-${Date.now()}`, type: 'gift', ...firstGift },
    { id: `star-${Date.now()}`, type: 'star', ...firstStar },
    { id: `candy-${Date.now()}`, type: 'candy', ...randomPosition([firstGift, firstStar]) },
  ]
}

export function scoreFor(type) {
  return { gift: 100, star: 50, candy: 25 }[type] ?? 0
}
