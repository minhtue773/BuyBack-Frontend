import { getMeAction } from '@/actions/auth';
import ProfileDropdown from './ProfileDropdown';

export default async function ButtonProfile() {
  // Gọi API lấy user trên Server
  const user = await getMeAction();

  return <ProfileDropdown user={user} />;
}
