// app/page.tsx (Server Component)
import { SingleSelectCards } from '@/components/common/SingleSelectCards';
import { ImeiSearchForm } from '@/components/common/ImeiSearchForm';

interface PageProps {
  searchParams: Promise<{ service?: string }>;
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <section className="flex h-full flex-col items-center justify-center">
      <div className="mx-auto max-w-7xl space-y-12 px-6 md:px-8">
        <SingleSelectCards />
        <div className="flex w-full flex-col items-center justify-center gap-4 rounded-lg border bg-card p-8">
          <div>
            <p className="text-center text-sm text-muted-foreground">
              Dịch vụ đang chọn: <span className="font-semibold text-red-500">test</span>
            </p>
          </div>
          <CheckImeiSection service={params.service || 'test'} />
        </div>
      </div>
    </section>
  );
}
