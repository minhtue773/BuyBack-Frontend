'use client';

import { logoutAction } from '@/actions/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/toast';
import { LogOut } from 'lucide-react';
import { useTransition } from 'react';

export default function ProfileDropdown({ user }: { user: any }) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      const res = await logoutAction();
      if (!res.success) {
        toast.add({
          type: 'error',
          description: res.error || 'Lỗi khi đăng xuất',
          timeout: 2000,
        });
        return;
      }
      toast.add({
        type: 'success',
        description: 'Đăng xuất thành công!',
        timeout: 2000,
      });

      window.location.href = '/login';
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="link" className="border-none p-0 outline-none">
            <Avatar>
              <AvatarImage
                src="https://github.com/shadcn.png"
                alt="@shadcn"
                className="grayscale"
              />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </Button>
        }
      />
      <DropdownMenuContent className="w-40" align="start">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <div className="flex items-center gap-1">
              <p>{user?.name || 'User'}</p>
              <p className="text-green-500">200.000 đ</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuItem>Nạp tiền</DropdownMenuItem>
          <DropdownMenuItem>Cài đặt</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <Button onClick={handleLogout} className="w-full cursor-pointer" disabled={isPending}>
              Log out <LogOut />
            </Button>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
