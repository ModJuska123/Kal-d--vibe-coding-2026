export default function Achievements({ achievements, onBack }) {
  const unlocked = achievements.filter((achievement) => achievement.unlocked).length
  return (
    <section className="content-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">ELFO GARBĖS SIENA</span>
          <h2>Pasiekimai</h2>
          <p>Kiekviena surinkta dovana priartina prie naujo apdovanojimo.</p>
        </div>
        <div className="challenge-count"><strong>{unlocked}</strong><span> / {achievements.length} atrakinta</span></div>
      </div>
      <div className="achievement-grid">
        {achievements.map((achievement) => (
          <article className={`achievement-card${achievement.unlocked ? ' is-unlocked' : ''}`} key={achievement.id}>
            <span className="achievement-icon">{achievement.unlocked ? achievement.icon : '🔒'}</span>
            <div>
              <span className="eyebrow">{achievement.unlocked ? 'ATRAKINTA' : 'UŽRAKINTA'}</span>
              <h3>{achievement.title}</h3>
              <p>{achievement.description}</p>
              <div className="progress-track"><span style={{ width: `${Math.min(100, (achievement.progress / achievement.goal) * 100)}%` }} /></div>
              <small>{achievement.progress.toLocaleString('lt-LT')} / {achievement.goal.toLocaleString('lt-LT')}</small>
            </div>
          </article>
        ))}
      </div>
      <button className="button button-quiet" onClick={onBack}>← Grįžti į meniu</button>
    </section>
  )
}
