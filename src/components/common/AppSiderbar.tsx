'use client';

import { LayoutDashboard, LogOut, ArrowLeftRight, CircleDollarSign, Database, ClipboardList, UsersRound, type LucideIcon } from 'lucide-react';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { logoutAction } from '@/actions/auth';
import { hasPermission, type AuthenticatedUser } from '@/lib/auth-types';

type NavigationItem = { title: string; url: string; icon: LucideIcon };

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

export function AppSidebar({ user }: { user: AuthenticatedUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, startLogout] = useTransition();
  const navItems = ([
    hasPermission(user, 'dashboard.view') && {
      title: 'Dashboard', url: '/', icon: LayoutDashboard,
    },
    hasPermission(user, 'trade_in.create') && {
      title: 'Thu máy', url: '/buyback', icon: ArrowLeftRight,
    },
    (hasPermission(user, 'trade_in.view') || hasPermission(user, 'trade_in.create')) && {
      title: 'Đơn thu máy', url: '/trade-in-orders', icon: ClipboardList,
    },
    (hasPermission(user, 'trade_in.view') || hasPermission(user, 'trade_in.create')) && {
      title: 'Giá thu', url: '/prices', icon: CircleDollarSign,
    },
    hasPermission(user, 'employee.view') && {
      title: 'Nhân viên', url: '/employees', icon: UsersRound,
    },
    hasPermission(user, 'settings.manage') && {
      title: 'Dữ liệu PKD', url: '/data', icon: Database,
    },
  ] as (NavigationItem | false)[]).filter((item): item is NavigationItem => item !== false);

  const logout = () => {
    startLogout(async () => {
      await logoutAction();
      router.replace('/login');
      router.refresh();
    });
  };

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
                T
              </div>
              <span className="truncate font-semibold">{user.name}</span>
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
              onClick={logout}
              disabled={isLoggingOut}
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
