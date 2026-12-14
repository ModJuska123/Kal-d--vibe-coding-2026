export default function SnowEffect({ count = 48 }) {
  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <i
          className="snowflake"
          key={index}
          style={{
            left: `${(index * 37 + 5) % 100}%`,
            animationDelay: `${(index * 0.71) % 12}s`,
            animationDuration: `${9 + ((index * 13) % 10)}s`,
            opacity: 0.32 + ((index * 17) % 65) / 100,
            width: `${3 + (index % 4)}px`,
            height: `${3 + (index % 4)}px`,
          }}
        />
      ))}
    </div>
  )
}
