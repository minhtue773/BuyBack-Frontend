import FinanceChartSection from './_component/FinanceChartSection';
import StatsOverviewSection from './_component/StatsOverviewSection';
import { Suspense } from 'react';
import SkeletonMain from './_component/SkeletonMain';

export default function Page() {
  return (
    <section className="flex w-full flex-col gap-10 md:gap-16">
      <Suspense fallback={<SkeletonMain heightClass="h-30" />}>
        <FinanceChartSection />
      </Suspense>
      <Suspense fallback={<SkeletonMain heightClass="h-80" />}>
        <StatsOverviewSection />
      </Suspense>
    </section>
  );
}
