import { formatSuccessHeadline } from "@/lib/mock";

type SuccessPageProps = {
  searchParams: Promise<{ nickname?: string | string[] }>;
};

function readNicknameParam(
  value: string | string[] | undefined,
): string | undefined {
  if (value == null) return undefined;
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return undefined;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams;
  const headline = formatSuccessHeadline(readNicknameParam(params.nickname));

  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
      <div className="mx-auto max-w-md space-y-4">
        <div
          className="mx-auto size-14 rounded-full bg-primary/20 ring-2 ring-primary/50"
          aria-hidden
        >
          <div className="flex h-full items-center justify-center">
            <span className="text-2xl text-primary" aria-hidden>
              ✓
            </span>
          </div>
        </div>
        <h1 className="text-2xl font-semibold text-primary text-balance sm:text-3xl">
          {headline}
        </h1>
      </div>
    </main>
  );
}
