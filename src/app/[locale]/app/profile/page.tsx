import {setRequestLocale} from 'next-intl/server';
import ProfileSettings from '@/components/ProfileSettings';

export default async function ProfilePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <ProfileSettings />;
}
