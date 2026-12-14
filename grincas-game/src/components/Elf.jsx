export default function Elf({ x, y, moving = false }) {
  return (
    <div
      className={`game-character elf-character${moving ? ' is-moving' : ''}`}
      style={{ left: `${x}%`, top: `${y}%` }}
      role="img"
      aria-label="Kalėdų elfas"
    >
      <span className="character-shadow" />
      <svg className="elf-art" viewBox="0 0 100 120" aria-hidden="true">
        <defs>
          <linearGradient id="elf-coat" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#39a36e" />
            <stop offset="1" stopColor="#176344" />
          </linearGradient>
          <linearGradient id="elf-hat" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#e85d57" />
            <stop offset="1" stopColor="#a82f39" />
          </linearGradient>
        </defs>
        <path d="M27 88 17 104q-2 5 5 6h21l4-21M73 88l10 16q2 5-5 6H57l-4-21" fill="#6e372e" />
        <path d="M25 67q25-14 50 0l8 29q-31 16-66 0z" fill="url(#elf-coat)" stroke="#123f31" strokeWidth="3" />
        <path d="m27 68 23 10 23-10-6 13-17 7-17-7z" fill="#f3d37e" />
        <path d="M22 76 9 86q-4 5 2 9l13 3 8-10M78 76l13 10q4 5-2 9l-13 3-8-10" fill="#e7aa7a" stroke="#873e3a" strokeWidth="3" />
        <path d="M39 80h22v10H39z" fill="#a83c3d" />
        <path d="M46 81h10v9H46z" fill="#f5d276" />
        <path d="M27 43q-12-9-16 0 8 12 20 9M73 43q12-9 16 0-8 12-20 9" fill="#efb78d" stroke="#b96c57" strokeWidth="2" />
        <path d="M28 34q0-19 22-20 22 1 22 21l-3 25q-2 16-19 16T31 60z" fill="#f4c49b" stroke="#b87961" strokeWidth="2" />
        <path d="M30 46q-9-12 0-27l8 7 9-16 6 13 13-8-1 19-9 9-4-10-8 10-7-8z" fill="#b87842" />
        <path d="M24 37q-8-22 8-27l-5-7q25 4 41 16 9 7 8 20l-8-9-7 1-7-7-12 5-8-5z" fill="url(#elf-hat)" stroke="#9e373a" strokeWidth="2" />
        <path d="M29 33q22-6 46 2l-1 8q-21-5-43 1z" fill="#f8eee0" />
        <circle cx="78" cy="12" r="6" fill="#f3d174" stroke="#fff1ba" strokeWidth="2" />
        <path d="M39 48q4-4 8 0M56 48q4-4 8 0" fill="none" stroke="#54352e" strokeWidth="3" strokeLinecap="round" />
        <circle cx="45" cy="50" r="1.7" fill="#332a26" />
        <circle cx="60" cy="50" r="1.7" fill="#332a26" />
        <path d="M48 59q4 4 9 0" fill="none" stroke="#a64d51" strokeWidth="2" strokeLinecap="round" />
        <circle cx="36" cy="57" r="3" fill="#e9897c" opacity=".55" />
        <circle cx="67" cy="57" r="3" fill="#e9897c" opacity=".55" />
      </svg>
      <span className="character-name">ELFAS</span>
    </div>
  )
}
