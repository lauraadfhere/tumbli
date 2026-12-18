import {Suspense} from 'react';
import {setRequestLocale} from 'next-intl/server';
import NewCvPicker from '@/components/NewCvPicker';
import Spinner from '@/components/Spinner';

export default async function NewCvPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      }
    >
      <NewCvPicker />
    </Suspense>
  );
}
