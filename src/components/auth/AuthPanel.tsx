import {getTranslations} from 'next-intl/server';
import Wordmark from '@/components/Wordmark';

export default async function AuthPanel() {
  const t = await getTranslations('Auth');
  const points = [t('panelPoint1'), t('panelPoint2'), t('panelPoint3')];

  return (
    <div className="depth-section--yellow hidden flex-col justify-between border-e border-[var(--panel-rule)] p-12 shadow-[var(--highlight)] lg:flex">
      <Wordmark size="text-[1.75rem]" />
      <div>
        <h2 className="max-w-md font-display text-5xl leading-[1.05] tracking-tight text-zinc-950">
          {t('panelTitle')}
        </h2>
        <p className="mt-4 max-w-sm font-ui text-base font-medium text-zinc-800">
          {t('panelSub')}
        </p>
        <ul className="mt-8 space-y-3">
          {points.map((point) => (
            <li
              key={point}
              className="flex items-center gap-3 font-ui text-sm font-bold uppercase tracking-[0.08em] text-zinc-950"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ffd900" strokeWidth="3" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>
      <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-700">
        Tumbli®
      </p>
    </div>
  );
}
