export default function Spinner({
  className = 'h-8 w-8 text-zinc-950',
}: {
  className?: string;
}) {
  return (
    <span className={`relative inline-block ${className}`} role="status" aria-label="Loading">
      {Array.from({length: 12}).map((_, i) => (
        <span
          key={i}
          className="loader-tick"
          style={{
            transform: `rotate(${i * 30}deg) translateY(-142%)`,
            animationDelay: `${(i - 12) * 0.092}s`,
          }}
        />
      ))}
    </span>
  );
}
