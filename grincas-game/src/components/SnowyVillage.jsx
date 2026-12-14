const houses = [
  { className: 'house-far-left', windows: 2 },
  { className: 'house-left', windows: 3 },
  { className: 'house-center', windows: 2 },
  { className: 'house-right', windows: 3 },
]

const trees = [
  { className: 'pine-left-back', size: 'small' },
  { className: 'pine-left', size: 'large' },
  { className: 'pine-right-back', size: 'small' },
  { className: 'pine-right', size: 'large' },
  { className: 'pine-far-right', size: 'medium' },
]

export default function SnowyVillage({ preview = false }) {
  return (
    <div className={`snowy-village${preview ? ' snowy-village-preview' : ''}`} aria-hidden="true">
      <div className="aurora aurora-first" />
      <div className="aurora aurora-second" />
      <div className="distant-mountain mountain-one" />
      <div className="distant-mountain mountain-two" />
      <div className="distant-mountain mountain-three" />
      <div className="village-ridge" />
      <div className="village-houses">
        {houses.map((house) => (
          <div className={`town-house ${house.className}`} key={house.className}>
            <span className="house-roof" />
            <span className="house-wall">
              {Array.from({ length: house.windows }, (_, index) => (
                <i className="house-window" key={index} />
              ))}
              <i className="house-door" />
            </span>
          </div>
        ))}
      </div>
      <div className="village-trees">
        {trees.map((tree) => (
          <div className={`town-pine ${tree.className} pine-${tree.size}`} key={tree.className}>
            <i /><i /><i /><span className="pine-trunk" />
          </div>
        ))}
      </div>
      {!preview && (
        <>
          <div className="village-fence">
            {Array.from({ length: 11 }, (_, index) => <i key={index} />)}
          </div>
          <div className="village-lantern">
            <i className="lantern-glow" />
            <i className="lantern-cap" />
            <i className="lantern-glass" />
            <i className="lantern-post" />
            <i className="lantern-foot" />
          </div>
          <div className="village-snowman">
            <i className="snowman-hat" />
            <i className="snowman-head"><b /><b /><em /></i>
            <i className="snowman-scarf" />
            <i className="snowman-body"><b /><b /><b /></i>
          </div>
          <div className="village-fox"><i /><b /><em /></div>
          <div className="village-ground" />
          <div className="foreground-snow foreground-snow-left" />
          <div className="foreground-snow foreground-snow-right" />
          <div className="snow-path" />
        </>
      )}
      <div className="village-stars"><i /><i /><i /><i /><i /><i /><i /><i /></div>
      <div className="village-moon"><i /></div>
      <div className="sky-reindeer">
        <svg viewBox="0 0 110 52" aria-hidden="true">
          <path d="M5 38h22l-5 5H8zM9 43h19" fill="none" stroke="#e9b65e" strokeWidth="2" strokeLinecap="round" />
          <path d="M29 36 42 31M27 37l10 5" fill="none" stroke="#e9b65e" strokeWidth="1.5" />
          <ellipse cx="54" cy="31" rx="17" ry="9" fill="#986344" />
          <path d="m43 36-4 9m15-8 1 9m10-13 6 8" fill="none" stroke="#80543f" strokeWidth="3" strokeLinecap="round" />
          <path d="M66 27q2-12 12-11l7 7-5 10-13 1" fill="#a97950" />
          <path d="M70 18q-5-7-2-12m4 8q5-8 3-12m1 12q8-5 9-10" fill="none" stroke="#e4d3a9" strokeWidth="2" strokeLinecap="round" />
          <circle cx="83" cy="25" r="2" fill="#db6660" />
          <circle cx="78" cy="21" r="1.2" fill="#f3e7d2" />
          <path d="M41 25q9-11 20-4" fill="none" stroke="#f4e3bf" strokeWidth="1.5" strokeDasharray="2 3" />
        </svg>
      </div>
    </div>
  )
}
