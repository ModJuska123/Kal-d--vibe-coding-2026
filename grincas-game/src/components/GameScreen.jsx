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
  const collectibles = createCollectibles()
  const keyFragments = []
  for (let index = 0; index < 3; index += 1) {
    const fragment = { id: `key-${level.id}-${index}`, type: 'key', ...randomPosition([{ x: 15, y: 52 }, ...collectibles, ...keyFragments]) }
    keyFragments.push(fragment)
  }
  return {
    status: 'playing',
    player: { x: 15, y: 52 },
    collectibles: [...collectibles, ...keyFragments],
    hazards: [],
    slushZones: [],
    keyCount: 0,
    keyFragments,
    signs: [],
    activeMechanic: null,
    darkUntil: 0,
    coalClue: null,
    reverseUntil: 0,
    frozenForestUntil: 0,
    jumpUntil: 0,
    safeTracksUntil: 0,
    fog: null,
    bats: null,
    lanternUntil: 0,
    riddleOpen: false,
    penguinAttack: false,
    sequence: [],
    sequenceInput: [],
    sequenceUntil: 0,
    sequenceRevealUntil: 0,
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
  const sequenceLength = useRef(3)

  const resetGame = useCallback(() => {
    const fresh = createGame(level)
    simulation.current = fresh
    finishSent.current = false
    gameCounted.current = true
    sequenceLength.current = 3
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
      if (event.code === 'Space' && simulation.current.status === 'playing') {
        event.preventDefault()
        const next = { ...simulation.current, jumpUntil: simulation.current.tick + 8 }
        simulation.current = next
        setGame(next)
      }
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
        const originalVector = DIRECTIONS[key]
        const vector = originalVector && tick < next.reverseUntil
          ? { ...originalVector, x: -originalVector.x }
          : originalVector
        if (vector) next.player = movePlayer(next.player, vector, movementStep)
      }

      let collectibles = [...next.collectibles]
      for (const item of collectibles) {
        if (!isTouching(next.player, item, 6)) continue
        if (item.type === 'key') {
          completed.push(item)
          next.keyCount += 1
          next.message = `Rakto dalis ${next.keyCount}/3!`
          continue
        }
        if (item.type === 'shard' && item.fake) {
          completed.push(item)
          next.score = Math.max(0, next.score - 10)
          next.coalClue = { x: item.x, y: item.y, expiresAt: tick + 40 }
          next.message = 'Netikra šukė virto anglimi! Šalia atsirado raštelis.'
          next.emotion = 'laugh'
          continue
        }
        if (item.type === 'lantern') {
          completed.push(item)
          next.lanternUntil = tick + 45
          next.message = 'Žibintas laikinai nuvijo šikšnosparnius! Jis švies ribotą laiką.'
          next.emotion = 'surprised'
          continue
        }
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
          if (item.type === 'key' || item.type === 'shard' || item.type === 'lantern') continue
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
        next.emotion = event.id === 'comment' || event.id === 'laugh' ? 'laugh' : 'smirk'
        next.nextEventAt = tick + 65 + Math.floor(Math.random() * 46)
        onChallenge('events', 1)
        next.activeMechanic = event.id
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
        } else if (event.id === 'icicles' || event.id === 'needles' || event.id === 'laugh') {
          const type = event.id === 'icicles' ? 'icicle' : event.id === 'needles' ? 'needle' : 'letter'
          if (type === 'needle') next.frozenForestUntil = tick + 90
          next.hazards = [...next.hazards, ...Array.from({ length: 3 }, (_, index) => ({
            id: `${type}-${tick}-${index}`,
            type,
            ...randomPosition([next.player, ...next.collectibles]),
            fallsAt: type === 'icicle' ? null : tick + 10 + index * 6,
            expiresAt: tick + 90,
          }))]
        } else if (event.id === 'coal') {
          next.hazards = [...next.hazards, ...Array.from({ length: 3 }, (_, index) => ({
            id: `coal-${tick}-${index}`,
            type: 'coal',
            ...randomPosition([next.player, ...next.collectibles]),
            fallsAt: tick + 8 + index * 5,
            expiresAt: tick + 75,
          }))]
        } else if (event.id === 'signs') {
          next.signs = [{ id: `sign-${tick}`, ...randomPosition([next.player, ...next.collectibles]) }]
        } else if (event.id === 'keys') {
          next.message = 'Rakto dalys paslėptos po visą lauką — surink visas tris!'
        } else if (event.id === 'tracks') {
          next.safeTracksUntil = tick + 75
        } else if (event.id === 'shard') {
          const shard = { id: `shard-${tick}`, type: 'shard', fake: true, ...randomPosition([next.player, ...next.collectibles]) }
          next.collectibles = [...next.collectibles, shard]
        } else if (event.id === 'drifts') {
          next.snowUntil = tick + 90
          next.hazards = [...next.hazards, ...Array.from({ length: 3 }, (_, index) => ({
            id: `drift-${tick}-${index}`,
            type: 'drift',
            ...randomPosition([next.player, ...next.collectibles]),
            expiresAt: tick + 90,
          }))]
        } else if (event.id === 'fog') {
          next.fog = { ...randomPosition([next.player, ...next.collectibles]), expiresAt: tick + 80 }
        } else if (event.id === 'bats') {
          next.bats = { ...randomPosition([next.player, ...next.collectibles]), expiresAt: tick + 90 }
          next.collectibles = [...next.collectibles, { id: `lantern-${tick}`, type: 'lantern', ...randomPosition([next.player, ...next.collectibles, next.bats]) }]
        } else if (event.id === 'riddle') {
          next.riddleOpen = true
        } else if (event.id === 'penguins') {
          next.penguins = { x: 80, y: 72, expiresAt: tick + 90 }
        } else if (event.id === 'sequence') {
          const sequence = Array.from({ length: sequenceLength.current }, () => 1 + Math.floor(Math.random() * 3))
          next.sequence = sequence
          next.sequenceInput = []
          next.sequenceUntil = tick + 100
          next.sequenceRevealUntil = tick + 18
        }
      }

      const stillHazards = []
      for (const hazard of next.hazards) {
        if (hazard.expiresAt <= tick) {
          onChallenge('dodges', 1)
          onChallenge('obstacles', 1)
          continue
        }
        let currentHazard = { ...hazard }
        if (hazard.type === 'icicle' && !hazard.fallsAt) {
          if (isTouching(next.player, hazard, 14)) currentHazard.fallsAt = tick + 10
          else {
            stillHazards.push(currentHazard)
            continue
          }
        }
        if (currentHazard.type === 'drift' && tick < next.jumpUntil) {
          stillHazards.push(currentHazard)
          continue
        }
        if (currentHazard.fallsAt && tick < currentHazard.fallsAt) {
          stillHazards.push(currentHazard)
          continue
        }
        if (currentHazard.type === 'coal' && isTouching(next.player, currentHazard, 7)) {
          next.darkUntil = tick + 40
          next.message = 'Anglis sudužo! Juodi dūmai aptemdė ekraną.'
          continue
        }
        stillHazards.push(currentHazard)
        if (tick >= next.invulnerableUntil && isTouching(next.player, currentHazard, 7)) {
          next.hearts -= 1
          next.invulnerableUntil = tick + 18
          next.message = 'Atsargiai! Sniego gniūžtė atėmė elfo jėgą!'
          next.emotion = 'laugh'
          onChallenge('obstacles', 1)
        }
      }
      next.hazards = stillHazards

      if (next.signs.some((sign) => isTouching(next.player, sign, 10))) {
        next.reverseUntil = tick + 45
        next.signs = []
        next.message = 'Palietei apverstą ženklą — valdymas susikeitė!'
      }
      if (next.fog?.expiresAt <= tick) next.fog = null
      if (next.coalClue?.expiresAt <= tick) next.coalClue = null
      if (next.bats?.expiresAt <= tick) next.bats = null
      if (next.penguins?.expiresAt <= tick) {
        next.penguins = null
        next.penguinAttack = false
      }
      if (tick >= next.sequenceUntil) {
        next.sequence = []
        next.sequenceInput = []
      }
      if (next.fog && isTouching(next.player, next.fog, 12)) {
        next.player = { x: 15, y: 52 }
        next.fog = null
        next.message = 'Žalias rūkas parbloškė tave į žaidimo pradžią!'
        next.emotion = 'laugh'
      }
      if (next.bats && isTouching(next.player, next.bats, 12) && tick >= next.lanternUntil && tick >= next.invulnerableUntil) {
        next.hearts -= 1
        next.invulnerableUntil = tick + 18
        next.message = 'Šikšnosparniai puola! Pirmiausia pasiimk žibintą.'
      }
      if (next.penguins && isTouching(next.player, next.penguins, 13)) {
        next.penguinAttack = true
      }
      if (tick % 20 === 0 && next.penguinAttack) {
        next.hearts -= 1
        next.message = 'Pingvinai puola — atiduok jiems dalį taškų!'
      }
      if (tick < next.safeTracksUntil && Math.abs(next.player.y - 52) > 13 && tick >= next.invulnerableUntil) {
        next.hearts -= 1
        next.invulnerableUntil = tick + 18
        next.player = { x: 15, y: 52 }
        next.message = 'Ledas lūžo! Laikykis žalių Grinčo pėdsakų.'
      }

      if (tick % 10 === 0) {
        next.timeLeft -= 1
        onChallenge('seconds', 1)
      }
      if (next.gifts >= level.gifts && next.keyCount >= 3 && isTouching(next.player, { x: 96, y: 52 }, 10)) next.status = 'won'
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

  const answerRiddle = (correct) => {
    const current = simulation.current
    const next = {
      ...current,
      riddleOpen: false,
      player: correct ? current.player : { x: 15, y: 52 },
      message: correct
        ? 'Teisingai! Sniego senis pasitraukia. Linksmų Kalėdų!'
        : 'Neteisingai! Sniego senis grąžino tave į pradžią.',
    }
    simulation.current = next
    setGame(next)
  }

  const pressSequence = (light) => {
    const current = simulation.current
    if (!current.sequence.length) return
    const expected = current.sequence[current.sequenceInput.length]
    const sequenceInput = expected === light ? [...current.sequenceInput, light] : []
    let sequence = current.sequence
    let sequenceRevealUntil = current.sequenceRevealUntil
    let sequenceUntil = current.sequenceUntil
    let message = 'Teisinga lemputė! Tęsk seką.'
    if (expected !== light) {
      message = 'Suklydai — įsimink seką ir bandyk iš naujo!'
      sequenceRevealUntil = current.tick + 18
      sequenceUntil = current.tick + 100
    }
    else if (sequenceInput.length === sequence.length) {
      sequenceLength.current += 1
      sequence = [...sequence, 1 + Math.floor(Math.random() * 3)]
      sequenceRevealUntil = current.tick + 18
      sequenceUntil = current.tick + 100
      message = `Puiku! Dabar įsimink ${sequence.length} lempučių seką.`
    }
    const next = { ...current, sequence, sequenceInput, sequenceRevealUntil, sequenceUntil, message }
    simulation.current = next
    setGame(next)
  }

  const givePenguinGift = () => {
    const next = {
      ...simulation.current,
      score: Math.max(0, simulation.current.score - Math.max(25, Math.ceil(simulation.current.score * 0.2))),
      penguinAttack: false,
      penguins: null,
      message: 'Pingvinai gavo dalį tavo taškų ir paliko kelią laisvą.',
    }
    simulation.current = next
    setGame(next)
  }

  const jump = () => {
    const next = { ...simulation.current, jumpUntil: simulation.current.tick + 8 }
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
      <div className={`playfield${game.snowUntil > game.tick ? ' snowstorm' : ''}${game.darkUntil > game.tick ? ' coal-dark' : ''}${game.frozenForestUntil > game.tick ? ' ice-forest' : ''}`} aria-label="Žaidimo laukas">
        <SnowyVillage />
        {game.safeTracksUntil > game.tick && <div className="safe-tracks" aria-label="Žali Grinčo pėdsakai – eik tik taku" />}
        <div className={`exit-gate${game.keyCount >= 3 ? ' exit-gate-open' : ''}`} aria-label={game.keyCount >= 3 ? 'Vartai atidaryti' : `Vartai užrakinti, raktai ${game.keyCount}/3`}>🚪</div>
        {game.fog && <span className="green-fog" style={{ left: `${game.fog.x}%`, top: `${game.fog.y}%` }} role="img" aria-label="Žalias rūkas – jį palietus grįši į pradžią">☁️</span>}
        {game.bats && <span className={`bat-cloud${game.tick < game.lanternUntil ? ' bats-scared' : ''}`} style={{ left: `${game.bats.x}%`, top: `${game.bats.y}%` }} role="img" aria-label={game.tick < game.lanternUntil ? 'Žibinto išgąsdinti šikšnosparniai' : 'Šikšnosparniai'}>🦇</span>}
        {game.penguins && <span className="penguin-gang" style={{ left: `${game.penguins.x}%`, top: `${game.penguins.y}%` }} role="img" aria-label="Pikti pingvinai">🐧🐧</span>}
        {game.signs.map((sign) => <span className="reversed-sign" style={{ left: `${sign.x}%`, top: `${sign.y}%` }} key={sign.id} role="img" aria-label="Apverstas kelio ženklas – palietus susikeis valdymas">↔️</span>)}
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
            aria-label={item.stolen ? 'Pavogta dovana' : item.type === 'gift' ? 'Dovana' : item.type === 'star' ? 'Žvaigždutė' : item.type === 'candy' ? 'Saldainis' : item.type === 'key' ? 'Rakto dalis' : item.type === 'shard' ? 'Netikra šukė' : 'Žibintas'}
          >
            {item.type === 'gift' ? '🎁' : item.type === 'star' ? '⭐' : item.type === 'candy' ? '🍬' : item.type === 'key' ? '🗝️' : item.type === 'shard' ? '💎' : '🏮'}
          </span>
        ))}
        {game.coalClue && (
          <>
            <span className="coal-remnant" style={{ left: `${game.coalClue.x}%`, top: `${game.coalClue.y}%` }} role="img" aria-label="Anglimi virtusi netikra šukė">⚫</span>
            <span className="coal-note" style={{ left: `${game.coalClue.x}%`, top: `${game.coalClue.y}%` }}>„Prieš 50 metų dingo pirmoji Kalėdų žvaigždė...“</span>
          </>
        )}
        {game.hazards.map((hazard) => (
          <span className={`game-hazard hazard-${hazard.type || 'snowball'}${hazard.fallsAt > game.tick ? ' hazard-warning' : ''}`} style={{ left: `${hazard.x}%`, top: `${hazard.y}%` }} key={hazard.id} role="img" aria-label={hazard.type === 'icicle' ? 'Krintantis varveklis' : hazard.type === 'needle' ? 'Ledo adata' : hazard.type === 'drift' ? 'Sniego kauburys – peršok' : hazard.type === 'letter' ? 'Krintanti raidė CHA' : hazard.type === 'coal' ? 'Krintanti anglis' : 'Sniego kliūtis'}><i>{hazard.type === 'icicle' ? '🔻' : hazard.type === 'needle' ? '🧊' : hazard.type === 'drift' ? '☃️' : hazard.type === 'letter' ? 'CHA' : hazard.type === 'coal' ? '⚫' : '✳'}</i></span>
        ))}
        <Elf x={game.player.x} y={game.player.y} moving={moving} />
        {game.darkUntil > game.tick && <div className="coal-smoke" aria-label="Juodi dūmai aptemdė ekraną" />}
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
        {game.riddleOpen && (
          <div className="mechanic-panel">
            <strong>Kas atneša dovanas per Kalėdas?</strong>
            <div><button onClick={() => answerRiddle(false)}>Velykų zuikis</button><button onClick={() => answerRiddle(true)}>Kalėdų Senelis</button><button onClick={() => answerRiddle(false)}>Grinčas</button></div>
          </div>
        )}
        {game.sequence.length > 0 && (
          <div className="mechanic-panel sequence-panel">
            <strong>{game.tick < game.sequenceRevealUntil ? `Įsimink: ${game.sequence.join(' → ')}` : `Pakartok seką (${game.sequence.length} lempučių)`}</strong>
            <div>{[1, 2, 3].map((light) => <button disabled={game.tick < game.sequenceRevealUntil} className={game.sequenceInput.length && game.sequence[game.sequenceInput.length - 1] === light ? 'sequence-active' : ''} key={light} onClick={() => pressSequence(light)}>🌲 {light}</button>)}</div>
          </div>
        )}
        {game.penguinAttack && <button className="penguin-offer" onClick={givePenguinGift}>Atiduoti pingvinams 20% taškų</button>}
        {game.keyCount < 3 && <div className="key-counter">🗝️ Raktai {game.keyCount}/3</div>}
        {game.gifts >= level.gifts && game.keyCount >= 3 && <div className="gate-hint">Dovanos ir raktai surinkti — pasiek vartus!</div>}
        {game.reverseUntil > game.tick && <div className="reverse-warning">↔️ Valdymas apverstas</div>}
        {game.lanternUntil > game.tick && <div className="lantern-timer">🏮 Žibintas {Math.ceil((game.lanternUntil - game.tick) / 10)} s</div>}
        {game.status !== 'playing' && (
          <GameOver
            result={game}
            onAgain={resetGame}
            onMenu={onBack}
          />
        )}
      </div>
      <div className="game-controls">
        <div className="keyboard-hint"><span className="keycap">↑</span><span className="keycap">W</span> judėk rodyklėmis arba WASD · tarpas – šuolis</div>
        <button className="jump-button" onClick={jump}>⬆ Peršokti</button>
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
