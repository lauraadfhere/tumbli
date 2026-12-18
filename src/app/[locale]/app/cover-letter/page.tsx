import {setRequestLocale} from 'next-intl/server';
import CoverLetterEditor from '@/components/CoverLetterEditor';

export default async function CoverLetterPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <CoverLetterEditor />;
}
