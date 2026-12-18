import fs from 'node:fs';

const files = [
  'src/app/[locale]/page.tsx',
  'src/app/[locale]/pricing/page.tsx',
  'src/components/auth/LoginForm.tsx',
  'src/components/auth/SignupForm.tsx',
  'src/components/ProfileSettings.tsx',
  'src/app/[locale]/login/page.tsx',
  'src/app/[locale]/signup/page.tsx',
];

const pairs = [
  ['bg-[#027564]', 'bg-zinc-950'],
  ['hover:bg-[#015c4f]', 'hover:bg-zinc-800'],
  ['hover:bg-[#027564]', 'hover:bg-zinc-950'],
  ['border-[#027564]', 'border-zinc-950'],
  ['focus:border-[#027564]', 'focus:border-zinc-950'],
  ['focus:ring-[#027564]/15', 'focus:ring-[#ffd900]/40'],
  ['text-[#027564]', 'text-zinc-950'],
  ['hover:text-[#015c4f]', 'hover:text-zinc-800'],
  ['hover:text-[#027564]', 'hover:text-zinc-950'],
  ['shadow-[#027564]/25', 'shadow-zinc-950/20'],
  ['shadow-[#027564]/30', 'shadow-zinc-950/25'],
  ['rgba(2,117,100,0.3)', 'rgba(24,24,27,0.25)'],
  ['stroke="#027564"', 'stroke="#18181b"'],
  ['accent-[#027564]', 'accent-zinc-950'],
  ['bg-[#027564]/[0.06]', 'bg-[#ffd900]/30'],
  ['hover:bg-[#027564]/5', 'hover:bg-[#ffd900]/20'],
  ['open:border-[#027564]', 'open:border-zinc-950'],
  ['group-open:text-[#027564]', 'group-open:text-zinc-950'],
  ['bg-[#f4f4f3]', 'bg-[var(--surface-muted)]'],
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let source = fs.readFileSync(file, 'utf8');
  for (const [from, to] of pairs) source = source.replaceAll(from, to);
  fs.writeFileSync(file, source);
  console.log('patched', file);
}
