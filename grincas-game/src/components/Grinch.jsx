export default function Grinch({ x = 82, y = 22, emotion = 'smirk' }) {
  const mouths = {
    smirk: 'M40 57q12 8 23-3',
    surprised: 'M47 54q6-5 12 0v7q-6 6-12 0z',
    laugh: 'M39 54q13 17 27 0l-3 10H43z',
    happy: 'M40 55q12 12 25 0',
  }
  return (
    <div
      className="game-character grinch-character"
      style={{ left: `${x}%`, top: `${y}%` }}
      role="img"
      aria-label="Grinčas"
    >
      <span className="character-shadow" />
      <svg className="grinch-art" viewBox="0 0 100 120" aria-hidden="true">
        <defs>
          <linearGradient id="grinch-fur" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#b6d84e" />
            <stop offset="1" stopColor="#4a8c3d" />
          </linearGradient>
          <linearGradient id="grinch-coat" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#d84849" />
            <stop offset="1" stopColor="#8c2635" />
          </linearGradient>
        </defs>
        <path d="M27 77q23-15 47 0l12 28q-39 13-72 0z" fill="url(#grinch-coat)" stroke="#752a35" strokeWidth="3" />
        <path d="m22 103 58 1-1 10-57-1z" fill="#f5eee1" />
        <path d="M30 83 17 91q-4 5 2 9l14 1M71 83l13 8q4 5-2 9l-14 1" fill="#68a544" stroke="#377044" strokeWidth="3" />
        <path d="M34 79q-11 13-1 23l-9 5-7-17q2-9 17-11M67 79q11 13 1 23l9 5 7-17q-2-9-17-11" fill="#f2e7d6" />
        <path d="M24 44q-16-3-18 7 14 8 27 3M76 44q16-3 18 7-14 8-27 3" fill="url(#grinch-fur)" stroke="#56883c" strokeWidth="2" />
        <path d="M22 42q-1-24 26-30 30 1 31 30l-5 26q-5 18-24 17-20-2-24-20z" fill="url(#grinch-fur)" stroke="#56883c" strokeWidth="2" />
        <path d="M27 34q-3-19 10-25l-4-8q17 7 24 2l-2 10q15-9 25 3l-8 3q10 8 5 21l-8-8-8 3-10-9-9 12-8-8z" fill="#80b946" />
        <path d="M25 25q-2-16 13-18l-3-6q21 4 34 14 10 8 9 20L65 26 52 30 40 23z" fill="#b82f3b" stroke="#802938" strokeWidth="2" />
        <path d="M29 24q21-7 47 2l-1 8q-24-6-44 1z" fill="#f4eee0" />
        <circle cx="77" cy="14" r="5" fill="#f4d57c" stroke="#fff1ba" strokeWidth="2" />
        <path d={emotion === 'surprised' ? 'M34 43q7-6 14 0M58 43q7-6 14 0' : 'M34 44q8 6 15 0M58 44q8 6 14 0'} fill="none" stroke="#354d31" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="43" cy="49" rx="3" ry="4" fill="#f4eee0" />
        <ellipse cx="63" cy="49" rx="3" ry="4" fill="#f4eee0" />
        <circle cx="44" cy="50" r="1.5" fill="#243524" />
        <circle cx="63" cy="50" r="1.5" fill="#243524" />
        <path d="M45 55q5-4 10 0" fill="none" stroke="#e8a159" strokeWidth="2" />
        <path d={mouths[emotion] ?? mouths.smirk} fill={emotion === 'laugh' ? '#572b2c' : 'none'} stroke="#493b30" strokeWidth="2.5" strokeLinecap="round" />
        <path d="m48 64 4 7 4-7" fill="#fff3db" stroke="#fff3db" strokeWidth="1" />
      </svg>
      <span className="character-name">GRINČAS</span>
    </div>
  )
}
