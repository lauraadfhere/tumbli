import type {CvTemplate} from '@/lib/cv';

export default function TemplateThumb({
  variant,
}: {
  variant: CvTemplate;
}) {
  return (
    <div className="relative aspect-[1/1.35] w-full overflow-hidden rounded bg-white p-3">
      {variant === 'classic' && (
        <>
          <div className="mx-auto h-[7px] w-2/5 rounded-full bg-zinc-800" />
          <div className="mx-auto mt-1.5 h-[4px] w-1/3 rounded-full bg-zinc-300" />
          <div className="mt-3 h-px w-full bg-zinc-200" />
          {[70, 55, 62].map((w, i) => (
            <div key={i} className="mt-3">
              <div className="h-[4px] rounded-full bg-zinc-700" style={{width: '24%'}} />
              <div className="mt-1.5 space-y-1">
                <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w}%`}} />
                <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w - 12}%`}} />
              </div>
            </div>
          ))}
        </>
      )}
      {variant === 'modern' && (
        <div className="flex h-full gap-2.5">
          <div className="w-[30%] space-y-2 rounded-sm bg-zinc-900 p-2">
            <div className="h-6 w-6 rounded-full bg-white/90" />
            <div className="h-[3px] w-full rounded-full bg-white/50" />
            <div className="h-[3px] w-4/5 rounded-full bg-white/30" />
            <div className="h-[3px] w-full rounded-full bg-white/30" />
            <div className="h-[3px] w-3/5 rounded-full bg-white/30" />
          </div>
          <div className="flex-1 space-y-2.5 pt-0.5">
            <div className="h-[5px] w-3/5 rounded-full bg-zinc-800" />
            {[82, 68, 76].map((w, i) => (
              <div key={i}>
                <div className="h-[3px] w-1/3 rounded-full bg-zinc-700" />
                <div className="mt-1 space-y-1">
                  <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w}%`}} />
                  <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w - 14}%`}} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {variant === 'serif' && (
        <>
          {/* big serif name + small-caps title, hairline contact row — GDocs serif look */}
          <div className="h-[9px] w-1/2 rounded-[2px] bg-zinc-900" />
          <div className="mt-1 h-[3.5px] w-1/4 rounded-full bg-zinc-500" />
          <div className="mt-2.5 flex items-center justify-between border-y border-zinc-300 py-1.5">
            <div className="h-[3px] w-[26%] rounded-full bg-zinc-300" />
            <div className="h-[3px] w-[18%] rounded-full bg-zinc-300" />
            <div className="h-[3px] w-[24%] rounded-full bg-zinc-300" />
          </div>
          {[70, 58, 64].map((w, i) => (
            <div key={i} className="mt-3">
              <div className="h-[4px] w-[26%] rounded-[1px] bg-zinc-800" />
              <div className="mt-1.5 space-y-1">
                <div className="h-[3px] rounded-full bg-zinc-400" style={{width: '20%'}} />
                <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w}%`}} />
                <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w - 14}%`}} />
              </div>
            </div>
          ))}
        </>
      )}
      {variant === 'onyx' && (
        <div className="flex h-full gap-0">
          <div className="w-[34%] space-y-2 bg-zinc-950 p-2">
            <div className="h-6 w-6 rounded-sm bg-[#ffd900]" />
            <div className="h-[3.5px] w-full rounded-full bg-white/80" />
            <div className="h-[3px] w-2/3 rounded-full bg-[#ffd900]" />
            <div className="mt-1 space-y-1">
              <div className="h-[2.5px] w-1/2 rounded-full bg-[#ffd900]" />
              {[80, 65, 72, 58].map((w, i) => (
                <div key={i} className="h-[2.5px] rounded-full bg-white/30" style={{width: `${w}%`}} />
              ))}
            </div>
          </div>
          <div className="flex-1 space-y-2.5 bg-white p-2.5">
            {[74, 60, 68].map((w, i) => (
              <div key={i}>
                <div className="h-[4px] w-2/5 rounded-[1px] bg-zinc-900 ring-1 ring-inset ring-[#ffd900]" />
                <div className="mt-1.5 space-y-1">
                  <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w}%`}} />
                  <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w - 14}%`}} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {variant === 'minimal' && (
        <>
          <div className="h-[8px] w-1/2 rounded-full bg-zinc-800" />
          <div className="mt-1.5 h-[4px] w-2/5 rounded-full bg-zinc-300" />
          <div className="mt-4 space-y-3.5">
            {[64, 78, 58].map((w, i) => (
              <div key={i}>
                <div className="h-[4px] w-1/4 rounded-full bg-zinc-700" />
                <div className="mt-1.5 space-y-1">
                  <div className="h-[3px] rounded-full bg-zinc-200" style={{width: `${w}%`}} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
