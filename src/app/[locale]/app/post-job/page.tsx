import {setRequestLocale} from 'next-intl/server';
import PostJob from '@/components/PostJob';

export default async function PostJobPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <PostJob />;
}
