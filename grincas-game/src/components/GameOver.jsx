export default function GameOver({ result, onAgain, onMenu }) {
  const won = result.status === 'won'
  return (
    <div className="game-over-backdrop">
      <section className="game-over-card">
        <span className="game-over-icon">{won ? '🎄' : '☃️'}</span>
        <span className="eyebrow">{won ? 'MISIJĄ ĮVYKDEI' : 'MISIJA BAIGĖSI'}</span>
        <h2>{won ? 'Kalėdos išgelbėtos!' : 'Grinčas šįkart laimėjo...'}</h2>
        <p>{won ? 'Dovanos saugios, o Kalėdų dvasia sugrįžo į miestelį.' : 'Dar vienas bandymas – ir Grinčas tikrai nebeturės šansų!'}</p>
        <div className="run-summary">
          <span>Taškai <b>{result.score.toLocaleString('lt-LT')}</b></span>
          <span>Dovanos <b>🎁 {result.gifts}</b></span>
          <span>Žvaigždutės <b>⭐ {result.stars}</b></span>
          <span>Saldainiai <b>🍬 {result.candies}</b></span>
        </div>
        <div className="game-over-actions">
          <button className="button button-primary" onClick={onAgain}>Žaisti dar kartą <span>↻</span></button>
          <button className="button button-quiet" onClick={onMenu}>← Į meniu</button>
        </div>
      </section>
    </div>
  )
}
