import { useCallback, useEffect, useRef, useState } from 'react'
import { createCollectibles, getMovementStep, isTouching, movePlayer, randomPosition, scoreFor } from '../game/gameLogic.js'
import { getRandomGrinchEvent } from '../game/grinchEvents.js'
import Elf from './Elf.jsx'
import Grinch from './Grinch.jsx'
import ScoreBoard from './ScoreBoard.jsx'
import GameOver from './GameOver.jsx'
import SnowyVillage from './SnowyVillage.jsx'

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 },
}

function createGame(level) {
  return {
    status: 'playing',
    player: { x: 15, y: 52 },
    collectibles: createCollectibles(),
    hazards: [],
    slushZones: [],
    score: 0,
    gifts: 0,
    stars: 0,
    candies: 0,
    hearts: 3,
    timeLeft: level.seconds,
    tick: 0,
    snowUntil: 0,
    lights: 0,
    message: 'Surink dovanėles ir saugokis Grinčo išdaigų!',
    emotion: 'smirk',
    invulnerableUntil: 0,
    nextEventAt: 55 + Math.floor(Math.random() * 36),
    levelId: level.id,
  }
}

export default function GameScreen({ level, onBack, onChallenge, onFinish }) {
  const [game, setGame] = useState(() => createGame(level))
  const [moving, setMoving] = useState(false)
  const simulation = useRef(game)
  const pressed = useRef(new Set())
  const finishSent = useRef(false)
  const gameCounted = useRef(false)
  const tickTimer = useRef(null)
  const touchTimer = useRef(null)
  const direction = useRef(null)

  const resetGame = useCallback(() => {
    const fresh = createGame(level)
    simulation.current = fresh
    finishSent.current = false
    gameCounted.current = true
    pressed.current.clear()
    setMoving(false)
    setGame(fresh)
    onChallenge('games', 1)
  }, [level, onChallenge])

  useEffect(() => {
    if (!gameCounted.current) {
      gameCounted.current = true
      onChallenge('games', 1)
    }
  }, [onChallenge])

  useEffect(() => {
    const onKeyDown = (event) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      if (DIRECTIONS[key] && simulation.current.status === 'playing') {
        event.preventDefault()
        pressed.current.add(key)
        setMoving(true)
      }
    }
    const onKeyUp = (event) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      pressed.current.delete(key)
      if (pressed.current.size === 0) setMoving(false)
    }
    const clearKeys = () => {
      pressed.current.clear()
      setMoving(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
    }
  }, [])

  useEffect(() => {
    tickTimer.current = window.setInterval(() => {
      const current = simulation.current
      if (current.status !== 'playing') return

      const tick = current.tick + 1
      let next = {
        ...current,
        tick,
        slushZones: current.slushZones.filter((zone) => zone.expiresAt > tick),
      }
      let completed = []
      const movementStep = getMovementStep(next.player, next.slushZones)
      for (const key of pressed.current) {
        const vector = DIRECTIONS[key]
        if (vector) next.player = movePlayer(next.player, vector, movementStep)
      }

      let collectibles = [...next.collectibles]
      for (const item of collectibles) {
        if (!isTouching(next.player, item, 6)) continue
        completed.push(item)
        const type = item.stolen ? 'gift' : item.type
        next.score += scoreFor(type)
        if (type === 'gift') next.gifts += 1
        if (type === 'star') next.stars += 1
        if (type === 'candy') next.candies += 1
        onChallenge('combo', 1)
        onChallenge(type === 'gift' ? 'gifts' : type === 'star' ? 'stars' : 'candy', 1)
        if (type === 'gift') onChallenge('singleGifts', 1)
        if (type === 'star') onChallenge('singleStars', 1)
        if (type === 'candy') onChallenge('singleCandy', 1)
      }
      if (completed.length) {
        const collectedIds = new Set(completed.map((item) => item.id))
        collectibles = collectibles.filter((item) => !collectedIds.has(item.id))
        for (const item of completed) {
          const replacement = randomPosition([next.player, ...collectibles])
          collectibles.push({
            id: `${item.type}-${tick}-${Math.random()}`,
            type: item.type,
            ...replacement,
          })
          next.message = item.stolen ? 'Atgavai Grinčo pavogtą dovaną! Puiku!' : {
            gift: 'Dovana tavo! Kalėdos vis arčiau! 🎁',
            star: 'Žvaigždutė suteikia papildomų taškų! ⭐',
            candy: 'Saldus energijos pliūpsnis! 🍬',
          }[item.type]
          next.emotion = 'surprised'
        }
        next.collectibles = collectibles
      }

      if (tick >= next.nextEventAt) {
        const event = getRandomGrinchEvent()
        next.message = event.line
        next.emotion = event.id === 'comment' ? 'laugh' : 'smirk'
        next.nextEventAt = tick + 65 + Math.floor(Math.random() * 46)
        onChallenge('events', 1)
        if (event.id === 'obstacle') {
          next.hazards = [...next.hazards, { id: `hazard-${tick}`, ...randomPosition([next.player, ...next.collectibles]), expiresAt: tick + 72 }]
        } else if (event.id === 'stolen') {
          next.collectibles = [
            ...next.collectibles.filter((item) => item.type !== 'gift'),
            { id: `stolen-${tick}`, type: 'gift', stolen: true, x: 78, y: 30 },
          ]
        } else if (event.id === 'snow') {
          next.snowUntil = tick + 28
        } else if (event.id === 'slush') {
          const avoid = [next.player, ...next.collectibles]
          const firstZone = { ...randomPosition(avoid), radius: 13, expiresAt: tick + 90 }
          const secondZone = { ...randomPosition([...avoid, firstZone]), radius: 13, expiresAt: tick + 90 }
          next.slushZones = [firstZone, secondZone]
        } else if (event.id === 'lights') {
          next.lights = 3
        }
      }

      const stillHazards = []
      for (const hazard of next.hazards) {
        if (hazard.expiresAt <= tick) {
          onChallenge('dodges', 1)
          onChallenge('obstacles', 1)
          continue
        }
        stillHazards.push(hazard)
        if (tick >= next.invulnerableUntil && isTouching(next.player, hazard, 7)) {
          next.hearts -= 1
          next.invulnerableUntil = tick + 18
          next.message = 'Atsargiai! Sniego gniūžtė atėmė elfo jėgą!'
          next.emotion = 'laugh'
          onChallenge('obstacles', 1)
        }
      }
      next.hazards = stillHazards

      if (tick % 10 === 0) {
        next.timeLeft -= 1
        onChallenge('seconds', 1)
      }
      if (next.gifts >= level.gifts) next.status = 'won'
      else if (next.hearts <= 0 || next.timeLeft <= 0) next.status = 'lost'

      simulation.current = next
      setGame(next)
    }, 100)

    return () => window.clearInterval(tickTimer.current)
  }, [level, onChallenge])

  useEffect(() => {
    if (game.status === 'playing' || finishSent.current) return
    finishSent.current = true
    onFinish({ ...game, won: game.status === 'won', levelId: level.id })
  }, [game, level.id, onFinish])

  const startTouch = (key) => (event) => {
    event.preventDefault()
    pressed.current.add(key)
    setMoving(true)
    direction.current = key
    window.clearInterval(touchTimer.current)
  }
  const stopTouch = () => {
    if (direction.current) pressed.current.delete(direction.current)
    direction.current = null
    setMoving(false)
    window.clearInterval(touchTimer.current)
  }

  const repairLight = () => {
    if (simulation.current.lights < 1) return
    const lights = simulation.current.lights - 1
    const next = {
      ...simulation.current,
      lights,
      message: lights === 0 ? 'Lemputės vėl šviečia! Puikiai padirbėjai! ✨' : simulation.current.message,
    }
    if (lights === 0) onChallenge('repairs', 1)
    simulation.current = next
    setGame(next)
  }

  return (
    <section className="game-screen">
      <div className="game-topline">
        <button className="back-link" onClick={onBack}>← Meniu</button>
        <span className="eyebrow">ŠIAURĖS AŠIGALIO GELBĖJIMO MISIJA</span>
        <span className="game-level-tag">LYGIS {level.id} / 3</span>
      </div>
      <ScoreBoard score={game.score} timeLeft={game.timeLeft} gifts={game.gifts} goal={level.gifts} hearts={game.hearts} levelName={level.name} />
      <div className={`playfield${game.snowUntil > game.tick ? ' snowstorm' : ''}`} aria-label="Žaidimo laukas">
        <SnowyVillage />
        {game.slushZones.map((zone, index) => (
          <div
            className="slush-zone"
            style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
            key={`${zone.x}-${zone.y}-${index}`}
            role="img"
            aria-label="Klampios pusnys – elfas čia juda dvigubai lėčiau"
          >
            <i>❄</i>
            <span>KLAMPI PUSNIS</span>
          </div>
        ))}
        <div className="light-string" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
        <Grinch emotion={game.emotion} />
        {game.collectibles.map((item) => (
          <span
            className={`collectible collectible-${item.type}${item.stolen ? ' collectible-stolen' : ''}`}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            key={item.id}
            role="img"
            aria-label={item.stolen ? 'Pavogta dovana' : item.type === 'gift' ? 'Dovana' : item.type === 'star' ? 'Žvaigždutė' : 'Saldainis'}
          >
            {item.type === 'gift' ? '🎁' : item.type === 'star' ? '⭐' : '🍬'}
          </span>
        ))}
        {game.hazards.map((hazard) => (
          <span className="game-hazard" style={{ left: `${hazard.x}%`, top: `${hazard.y}%` }} key={hazard.id} role="img" aria-label="Sniego kliūtis"><i>✳</i></span>
        ))}
        <Elf x={game.player.x} y={game.player.y} moving={moving} />
        {game.snowUntil > game.tick && <div className="snow-flurry" aria-label="Sniego pūga" />}
        {game.message && <div className="grinch-message"><span>👹 GRINČAS:</span> {game.message}</div>}
        {game.lights > 0 && (
          <div className="lights-repair">
            <span className="eyebrow">LEMPUČIŲ AVARIJA!</span>
            <strong>Paliesk visas tris lemputes</strong>
            <div className="repair-lights">
              {[0, 1, 2].map((light) => <button key={light} onClick={repairLight} aria-label={`Pataisyti lemputę ${light + 1}`}>💡</button>)}
            </div>
            <small>{game.lights} liko</small>
          </div>
        )}
        {game.status !== 'playing' && (
          <GameOver
            result={game}
            onAgain={resetGame}
            onMenu={onBack}
          />
        )}
      </div>
      <div className="game-controls">
        <div className="keyboard-hint"><span className="keycap">↑</span><span className="keycap">W</span> judėk rodyklėmis arba WASD</div>
        <div className="touch-pad" aria-label="Lietimo valdymas">
          <button className="touch-up" onPointerDown={startTouch('ArrowUp')} onPointerUp={stopTouch} onPointerLeave={stopTouch} aria-label="Judėti aukštyn">↑</button>
          <button className="touch-left" onPointerDown={startTouch('ArrowLeft')} onPointerUp={stopTouch} onPointerLeave={stopTouch} aria-label="Judėti kairėn">←</button>
          <button className="touch-down" onPointerDown={startTouch('ArrowDown')} onPointerUp={stopTouch} onPointerLeave={stopTouch} aria-label="Judėti žemyn">↓</button>
          <button className="touch-right" onPointerDown={startTouch('ArrowRight')} onPointerUp={stopTouch} onPointerLeave={stopTouch} aria-label="Judėti dešinėn">→</button>
        </div>
      </div>
    </section>
  )
}
