import { getListServices } from '@/actions/check-imei';
import CheckImeiSection from '@/components/common/CheckImeiSection';

export default async function Home() {
  const services = await getListServices();
  return <CheckImeiSection services={services} />;
}
