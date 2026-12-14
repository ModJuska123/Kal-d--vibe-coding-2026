export default function ScoreBoard({ score, timeLeft, gifts, goal, hearts, levelName }) {
  return (
    <div className="game-hud">
      <div className="hud-title">
        <span className="eyebrow">AKTYVI MISIJA</span>
        <strong>{levelName}</strong>
      </div>
      <div className="hud-stat">
        <span>TAŠKAI</span>
        <strong>{score.toLocaleString('lt-LT')}</strong>
      </div>
      <div className={`hud-stat timer-stat${timeLeft <= 15 ? ' urgent' : ''}`}>
        <span>LAIKAS</span>
        <strong>⏱ {timeLeft}s</strong>
      </div>
      <div className="hud-stat gift-stat">
        <span>DOVANOS</span>
        <strong>🎁 {gifts}/{goal}</strong>
      </div>
      <div className="hud-stat lives-stat">
        <span>ELFO JĖGOS</span>
        <strong>{'❤️'.repeat(hearts)}{'🤍'.repeat(Math.max(0, 3 - hearts))}</strong>
      </div>
    </div>
  )
}
