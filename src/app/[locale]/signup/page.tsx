import {setRequestLocale} from 'next-intl/server';
import SignupForm from '@/components/auth/SignupForm';
import AuthPanel from '@/components/auth/AuthPanel';

export default async function SignupPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <AuthPanel />
      <div className="flex items-center justify-center px-6 py-16">
        <SignupForm />
      </div>
    </div>
  );
}
