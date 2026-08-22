// app/page.tsx (Server Component)
import { SingleSelectCards } from '@/components/common/SingleSelectCards';
import { CHECK_SERVICES_OPTIONS } from '@/types/services';
import { InputGroup, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';

interface PageProps {
  searchParams: Promise<{ service?: string }>;
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;

  const firstAvailable =
    CHECK_SERVICES_OPTIONS.find((item) => !item.block) || CHECK_SERVICES_OPTIONS[0];
  const selectedId = params.service || firstAvailable?.id;
  const currentService =
    CHECK_SERVICES_OPTIONS.find((item) => item.id === selectedId) || firstAvailable;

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

        <div className="w-full max-w-md space-y-2">
          <InputGroup className="overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-primary">
            <InputGroupInput
              type="text"
              placeholder="Nhập IMEI/Serial No"
              className="border-none pl-3 text-base focus-visible:ring-0"
            />
            <InputGroupButton
              variant="default"
              className="h-9 cursor-pointer rounded-e-md bg-primary px-3 hover:bg-primary/90"
            >
              Kiểm tra
            </InputGroupButton>
          </InputGroup>
        </div>
      </div>
    </section>
  );
}
