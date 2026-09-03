import { GravityStarsBackground } from '@/components/animate-ui/components/backgrounds/gravity-stars';
import { AppSidebar } from '@/components/common/AppSiderbar';
import { DynamicBreadcrumb } from '@/components/common/DynamicBreadcrumb';
import Footer from '@/components/layout/Footer';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

export default function Page({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2" />
            <DynamicBreadcrumb />
          </div>
          <Avatar>
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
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
