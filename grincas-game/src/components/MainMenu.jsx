import SnowyVillage from './SnowyVillage.jsx'

const MENU_ITEMS = [
  { id: 'play', icon: '▶', label: 'Pradėti žaidimą', detail: 'Tęsk Kalėdų gelbėjimo misiją', primary: true },
  { id: 'challenges', icon: '✳', label: 'Kasdieniai iššūkiai', detail: '22 užduotys ir dovanų prizai' },
  { id: 'achievements', icon: '♛', label: 'Pasiekimai', detail: 'Tavo elfo apdovanojimai' },
  { id: 'about', icon: '✦', label: 'Apie žaidimą', detail: 'Susipažink su šiaurės ašigalio istorija' },
]

export default function MainMenu({ stats, onNavigate, audioEnabled, onToggleAudio }) {
  return (
    <section className="hero-layout">
      <div className="hero-copy">
        <div className="holiday-pill"><span /> KALĖDŲ GELBĖJIMO MISIJA</div>
        <h1>Išgelbėk Kalėdas<br /><span>nuo Grinčo!</span></h1>
        <p className="hero-description">Grinčas pavogė šventinę nuotaiką! Padėk elfui surinkti dovanas, išvengti išdaigų ir sugrąžinti Kalėdų stebuklą.</p>
        <div className="hero-actions">
          <button className="button button-primary hero-play" onClick={() => onNavigate('play')}>Pradėti žaidimą <span>→</span></button>
          <div className="level-hint">ELFO MISIJA <b>01 — 03</b></div>
        </div>
        <div className="hero-stats">
          <div><strong>{stats.bestScore.toLocaleString('lt-LT')}</strong><span>REKORDAS</span></div>
          <div><strong>🎁 {stats.gifts}</strong><span>IŠGELBĖTOS DOVANOS</span></div>
          <div><strong>⭐ {stats.stars}</strong><span>ŽVAIGŽDUTĖS</span></div>
        </div>
      </div>

      <div className="hero-art" aria-label="Elfas ruošiasi išgelbėti Kalėdas">
        <div className="art-glow" />
        <SnowyVillage preview />
        <div className="art-moon">✦</div>
        <div className="art-snowbank" />
        <span className="art-tree art-tree-left">🎄</span>
        <span className="art-tree art-tree-right">🎄</span>
        <div className="art-grinch">👹<span>😏</span></div>
        <div className="art-elf">🧝</div>
        <span className="art-gift gift-one">🎁</span>
        <span className="art-gift gift-two">🎁</span>
        <span className="art-star">⭐</span>
        <div className="art-speech">Pagauk, jei gali! <span>👹</span></div>
        <div className="art-caption"><span className="caption-dot" /> ŠIAURĖS AŠIGALIS · 24 D. IKI KALĖDŲ</div>
      </div>

      <nav className="menu-cards" aria-label="Pagrindinis meniu">
        {MENU_ITEMS.map((item) => (
          <button
            className={`menu-card${item.primary ? ' menu-card-primary' : ''}`}
            key={item.id}
            onClick={() => onNavigate(item.id)}
          >
            <span className="menu-card-icon">{item.icon}</span>
            <span className="menu-card-text"><strong>{item.label}</strong><small>{item.detail}</small></span>
            <span className="menu-card-arrow">↗</span>
          </button>
        ))}
      </nav>

      <div className="home-footer">
        <span>NUOTYKIS TĘSIASI <b>{stats.levelsCompleted} / 3 LYGIAI</b></span>
        <button className="sound-toggle" onClick={onToggleAudio} aria-pressed={audioEnabled}>
          <span>{audioEnabled ? '♫' : '♪̸'}</span> GARSAS {audioEnabled ? 'ĮJUNGTAS' : 'IŠJUNGTAS'}
        </button>
        <span>MAŽAS ELFO ŽINGSNIS, DIDELIS KALĖDŲ STEBUKLAS <b>✳</b></span>
      </div>
    </section>
  )
}
