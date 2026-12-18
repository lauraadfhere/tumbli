import {Suspense} from 'react';
import CvFullView from '@/components/CvFullView';
import Spinner from '@/components/Spinner';

export default function ViewCvPage({
  params,
}: {
  params: Promise<{cvId: string}>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner className="h-10 w-10" />
        </div>
      }
    >
      <CvFullView params={params} />
    </Suspense>
  );
}
