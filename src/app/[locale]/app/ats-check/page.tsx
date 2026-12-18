import {setRequestLocale} from 'next-intl/server';
import AtsScanner from '@/components/AtsScanner';

export default async function AtsCheckPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <AtsScanner />;
}
