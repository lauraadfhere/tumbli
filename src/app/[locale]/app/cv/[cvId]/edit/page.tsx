import {Suspense} from 'react';
import CvEditor from '@/components/CvEditor';
import Spinner from '@/components/Spinner';

export default function EditCvPage({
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
      <CvEditor params={params} />
    </Suspense>
  );
}
