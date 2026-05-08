import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Car,
  History,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const navLinkClass = ({ isActive }) =>
  cn(
    "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
  );

export function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const initial = (user?.name || user?.username || "U").slice(0, 1).toUpperCase();

  return (
    <div className="flex min-h-screen bg-muted/40">
      <aside className="flex w-64 flex-col border-r bg-background">
        <div className="flex h-16 items-center border-b px-6">
          <Car className="mr-2 h-6 w-6 text-primary" />
          <span className="text-lg font-semibold">VMS 車輛管理</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboard className="h-4 w-4" />
            儀表板
          </NavLink>
          <NavLink to="/vehicles" className={navLinkClass}>
            <Car className="h-4 w-4" />
            車輛管理
          </NavLink>
          {isAdmin && (
            <NavLink to="/employees" className={navLinkClass}>
              <Users className="h-4 w-4" />
              員工管理
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/activity-logs" className={navLinkClass}>
              <History className="h-4 w-4" />
              使用者紀錄
            </NavLink>
          )}
        </nav>
        <div className="border-t p-3 text-xs text-muted-foreground">
          MVP demo · MSW Mock API
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-end border-b bg-background px-6">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{initial}</AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <div className="text-sm font-medium leading-tight">
                    {user?.name}
                  </div>
                  <div className="text-xs text-muted-foreground leading-tight">
                    {user?.role === "admin" ? "管理者" : "一般使用者"}
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{user?.username}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                登出
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
