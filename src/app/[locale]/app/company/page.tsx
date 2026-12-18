import {setRequestLocale} from 'next-intl/server';
import CompanyProfile from '@/components/CompanyProfile';

export default async function CompanyPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <CompanyProfile />;
}
