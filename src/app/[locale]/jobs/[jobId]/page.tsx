import {Suspense} from 'react';
import {setRequestLocale} from 'next-intl/server';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JobPost from '@/components/JobPost';
import Spinner from '@/components/Spinner';

export default async function JobPostPage({
  params,
}: {
  params: Promise<{locale: string; jobId: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return (
    <div>
      <Navbar lightHero />
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center pt-16">
            <Spinner className="h-10 w-10" />
          </div>
        }
      >
        <JobPost params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
