'use client';

import {
  LayoutDashboard,
  QrCode,
  History,
  Receipt,
  Settings,
  LogOut,
  ArrowLeftRight,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Mảng danh sách các trang navigation
const navItems = [
  {
    title: 'Dashboard',
    url: '/',
    icon: LayoutDashboard,
  },
  // {
  //   title: 'Check IMEI',
  //   url: '/check-imei',
  //   icon: QrCode,
  // },
  {
    title: 'Thu máy',
    url: '/buyback',
    icon: ArrowLeftRight,
  },
  {
    title: 'Lịch sử đơn',
    url: '/orders',
    icon: History,
  },
  {
    title: 'Giao dịch',
    url: '/transactions',
    icon: Receipt,
  },
  {
    title: 'Cài đặt',
    url: '/settings',
    icon: Settings,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  return (
    <Sidebar collapsible="icon">
      {/* Header / Logo */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href={'/'} className="flex items-center justify-center" />}
              size="lg"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-amber-500 p-2 font-bold text-white">
                L
              </div>
              <span className="truncate font-semibold">LOGO</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Main Navigation */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Danh mục</SidebarGroupLabel>
          <SidebarMenu className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.url === '/' ? pathname === '/' : pathname.startsWith(item.url);
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.title}
                    render={<Link href={item.url} />}
                  >
                    <Icon size={18} />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer / Logout */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Đăng xuất"
              className="flex cursor-pointer justify-center bg-primary font-semibold text-primary-foreground hover:bg-red-700 hover:text-white"
            >
              <LogOut />
              <span>Đăng xuất</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
