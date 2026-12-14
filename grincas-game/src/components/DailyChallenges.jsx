import { getChallengeList } from '../challenges/challengeEngine.js'

export default function DailyChallenges({ progress, onBack }) {
  const challenges = getChallengeList(progress)
  const completed = challenges.filter((challenge) => challenge.completed).length

  return (
    <section className="content-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">KIEKVIENA DIENA – NAUJAS NUOTYKIS</span>
          <h2>Kasdieniai iššūkiai</h2>
          <p>Praleistų dienų iššūkiai niekur nedingsta – įveik juos savo tempu.</p>
        </div>
        <div className="challenge-count"><strong>{completed}</strong><span> / 22 įveikta</span></div>
      </div>
      <div className="challenge-grid">
        {challenges.map((challenge) => {
          const percent = Math.round((challenge.progress / challenge.goal) * 100)
          return (
            <article className={`challenge-card${challenge.completed ? ' is-complete' : ''}`} key={challenge.id}>
              <span className="challenge-icon">{challenge.completed ? '✓' : challenge.icon}</span>
              <div className="challenge-copy">
                <h3>{challenge.title}</h3>
                <p>{challenge.description}</p>
                <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
                <div className="challenge-meta">
                  <span>{challenge.completed ? 'ĮVEIKTA' : `${challenge.progress} / ${challenge.goal}`}</span>
                  <b>🎁 +{challenge.reward}</b>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <button className="button button-quiet" onClick={onBack}>← Grįžti į meniu</button>
    </section>
  )
}
