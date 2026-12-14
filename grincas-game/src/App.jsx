import { useCallback, useState } from 'react'
import MainMenu from './components/MainMenu.jsx'
import GameScreen from './components/GameScreen.jsx'
import DailyChallenges from './components/DailyChallenges.jsx'
import Achievements from './components/Achievements.jsx'
import SnowEffect from './components/SnowEffect.jsx'
import useGameProgress from './hooks/useGameProgress.js'
import { getLevel } from './game/levels.js'

function AboutGame({ onBack }) {
  return (
    <section className="content-panel about-panel">
      <span className="eyebrow">ŠVENTINIS NUOTYKIS VISAI ŠEIMAI</span>
      <h2>Apie žaidimą</h2>
      <p>Grinčas iškrėtė pokštą ir išbarstė Kalėdų dovanas po snieguotą miestelį. Padėk drąsiam elfui surasti dovanas, rink žvaigždes bei saldainius ir neleisk Grinčui pavogti švenčių!</p>
      <div className="about-facts">
        <div><span>🎁</span><strong>Rink dovanas</strong><small>Surink reikiamą skaičių, kad pereitum lygį.</small></div>
        <div><span>🎮</span><strong>Valdyk elfą</strong><small>Rodyklėmis, WASD arba lietimo mygtukais.</small></div>
        <div><span>😈</span><strong>Saugokis išdaigų</strong><small>Grinčas paslėpė kliūčių ir netikėtumų.</small></div>
      </div>
      <button className="button button-quiet" onClick={onBack}>← Grįžti į meniu</button>
    </section>
  )
}

export default function App() {
  const [screen, setScreen] = useState('home')
  const progress = useGameProgress()

  const addChallengeProgress = progress.addChallengeProgress
  const finishRun = useCallback((run) => {
    progress.recordRun(run)
    addChallengeProgress('score', run.score)
    if (run.won) {
      addChallengeProgress('wins', 1)
      const alreadyCompleted = progress.progress.levelsCompleted.includes(run.levelId)
      if (!alreadyCompleted) addChallengeProgress('levels', 1)
    }
  }, [addChallengeProgress, progress])

  const startLevel = Math.min(progress.progress.levelsCompleted.length + 1, 3)

  return (
    <main className="app-shell">
      <SnowEffect />
      <header className="site-header">
        <button className="brand-mark" onClick={() => setScreen('home')} aria-label="Grįžti į pagrindinį meniu">
          <span className="brand-icon">❄</span>
          <span>ELFO <b>ŠVENTĖS</b></span>
        </button>
        <div className="header-note"><span className="live-dot" /> KALĖDŲ DVASIAI IŠKILO PAVOJUS</div>
        <button className="header-level" onClick={() => setScreen('achievements')}>
          <span>ELFO LYGIS</span><b>{Math.min(progress.stats.levelsCompleted + 1, 3)} <i>✦</i></b>
        </button>
      </header>

      <div className="main-content">
        {screen === 'home' && (
          <MainMenu
            stats={progress.stats}
            onNavigate={setScreen}
            audioEnabled={progress.progress.audioEnabled}
            onToggleAudio={progress.toggleAudio}
          />
        )}
        {screen === 'play' && (
          <GameScreen
            key={startLevel}
            level={getLevel(startLevel)}
            onBack={() => setScreen('home')}
            onChallenge={addChallengeProgress}
            onFinish={finishRun}
          />
        )}
        {screen === 'challenges' && <DailyChallenges progress={progress.progress.challenges} onBack={() => setScreen('home')} />}
        {screen === 'achievements' && <Achievements achievements={progress.achievements} onBack={() => setScreen('home')} />}
        {screen === 'about' && <AboutGame onBack={() => setScreen('home')} />}
      </div>

      <footer className="site-footer">
        <span>✦ PAGAMINTA SU <b>KALĖDŲ MAGIJA</b></span>
        <span>ŠIAURĖS AŠIGALIS · 2026</span>
        <span>LINKSMŲ IR SAUGIŲ KALĖDŲ <b>❄</b></span>
      </footer>
    </main>
  )
}
