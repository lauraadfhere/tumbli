import {getTranslations, setRequestLocale} from 'next-intl/server';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JobsSearch from '@/components/JobsSearch';

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Jobs'});
  return {title: t('metaTitle')};
}

export default async function JobsPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return (
    <div>
      <Navbar lightHero />
      <JobsSearch />
      <Footer />
    </div>
  );
}
