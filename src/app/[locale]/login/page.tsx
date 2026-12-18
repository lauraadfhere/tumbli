import {setRequestLocale} from 'next-intl/server';
import LoginForm from '@/components/auth/LoginForm';

export default async function LoginPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface-muted)] px-6 py-14">
      <LoginForm />
    </div>
  );
}
