// app/page.tsx (Server Component)
import { SingleSelectCards } from '@/components/common/SingleSelectCards';
import { CHECK_SERVICES_OPTIONS } from '@/types/services';
import { InputGroup, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { ImeiSearchForm } from '@/components/common/ImeiSearchForm';

interface PageProps {
  searchParams: Promise<{ service?: string }>;
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;

  const firstAvailable =
    CHECK_SERVICES_OPTIONS.find((item) => !item.block) || CHECK_SERVICES_OPTIONS[0];
  const currentService =
    CHECK_SERVICES_OPTIONS.find((item) => item.id.toString() === params.service) || firstAvailable;

  const selectedId = currentService.id.toString();

  return (
    <section className="mx-auto max-w-7xl space-y-12 px-6 md:px-8">
      <SingleSelectCards options={CHECK_SERVICES_OPTIONS} selectedValue={selectedId} />

      <div className="flex w-full flex-col items-center justify-center gap-4 rounded-lg border bg-card p-8">
        <div>
          <p className="text-center text-sm text-muted-foreground">
            Dịch vụ đang chọn:{' '}
            <span className="font-semibold text-red-500">{currentService?.title}</span>
          </p>
        </div>

        <ImeiSearchForm selectedServiceID={currentService?.id} />
      </div>
    </section>
  );
}
