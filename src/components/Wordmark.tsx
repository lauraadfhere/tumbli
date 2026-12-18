import Image from 'next/image';

export default function Wordmark({
  className = '',
  dark = false,
  size = 'text-[1.5rem]',
}: {
  className?: string;
  dark?: boolean;
  withPeriod?: boolean;
  size?: string;
}) {
  return (
    <span className={`inline-flex items-center ${size} ${className}`}>
      <Image
        src="/risette2.png"
        alt="Risette"
        width={1024}
        height={140}
        className={`h-[1.15em] w-auto ${dark ? 'invert' : ''}`}
        priority
      />
    </span>
  );
}
