import Link from "next/link";
import { Button } from "@/components/ui/button";
import { isValidUuid } from "@/lib/write/validation";

type SuccessPageProps = {
  searchParams: Promise<{ person?: string }>;
};

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const { person } = await searchParams;
  const showPerson = person && isValidUuid(person);

  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold text-primary sm:text-3xl">
          Memory archived successfully
        </h1>
        <p className="max-w-md text-muted-foreground">
          Ký ức của bạn đã được lưu. Cảm ơn vì đã để lại một phần mình ở đây.
        </p>
        {showPerson ? (
          <p className="font-mono text-xs text-muted-foreground break-all">
            Mã người: {person}
          </p>
        ) : null}
      </div>
      <Button render={<Link href="/" />} size="lg">
        Về trang chủ
      </Button>
    </main>
  );
}
