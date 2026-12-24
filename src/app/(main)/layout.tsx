import { GravityStarsBackground } from '@/components/animate-ui/components/backgrounds/gravity-stars';
import { AppSidebar } from '@/components/common/AppSiderbar';
import { DynamicBreadcrumb } from '@/components/common/DynamicBreadcrumb';
import Footer from '@/components/layout/Footer';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { getCurrentUser } from '@/lib/current-user';
import { redirect } from 'next/navigation';

export default async function Page({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login?session=expired');

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2" />
            <DynamicBreadcrumb />
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.role?.label ?? 'Nhân viên'}</p>
            </div>
            <Avatar aria-label={`${user.name}, ${user.role?.label ?? 'Nhân viên'}`}>
              <AvatarFallback>{user.name.trim().slice(0, 2).toLocaleUpperCase('vi-VN')}</AvatarFallback>
            </Avatar>
          </div>
        </header>
        <main className="min-h-[90vh] p-4">
          <GravityStarsBackground
            starsCount={200}
            className="pointer-events-none absolute inset-0 z-0"
          />
          {children}
        </main>
        <Footer />
      </SidebarInset>
    </SidebarProvider>
  );
}
