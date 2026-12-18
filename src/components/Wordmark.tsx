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
        src="/brand/tumbli-logo.png"
        alt="Tumbli"
        width={1024}
        height={220}
        className={`h-[1.35em] w-auto ${dark ? 'brightness-0 invert' : ''}`}
        priority
      />
    </span>
  );
}
