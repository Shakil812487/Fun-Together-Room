import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, Crown, Building2, Coins, ShieldCheck, LogOut, Home,
  Mic2, Gift, Receipt, Megaphone, Ban, ScrollText, LifeBuoy, BarChart3, Settings,
  Globe2, UserCog, Wallet, EyeOff, Smartphone, Ghost, ToggleLeft,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Item = { title: string; url: string; icon: any; exact?: boolean };

const groups: { label: string; items: Item[] }[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", url: "/owner", icon: LayoutDashboard, exact: true },
      { title: "Analytics", url: "/owner/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Users", url: "/owner/users", icon: Users },
      { title: "Roles & Staff", url: "/owner/staff", icon: UserCog },
      { title: "Hosts", url: "/owner/hosts", icon: Mic2 },
      { title: "Country Managers", url: "/owner/countries", icon: Globe2 },
    ],
  },
  {
    label: "Business",
    items: [
      { title: "Agencies", url: "/owner/agencies", icon: Building2 },
      { title: "Rooms", url: "/owner/rooms", icon: Home },
    ],
  },
  {
    label: "Economy",
    items: [
      { title: "Coin Packages", url: "/owner/coins", icon: Coins },
      { title: "Gifts Catalog", url: "/owner/gifts", icon: Gift },
      { title: "Transactions", url: "/owner/transactions", icon: Receipt },
      { title: "Payouts", url: "/owner/payouts", icon: Wallet },
    ],
  },
  {
    label: "Moderation",
    items: [
      { title: "Bans", url: "/owner/bans", icon: Ban },
      { title: "Security", url: "/owner/security", icon: ShieldCheck },
      { title: "Audit Logs", url: "/owner/audit", icon: ScrollText },
    ],
  },
  {
    label: "Communication",
    items: [
      { title: "Announcements", url: "/owner/announcements", icon: Megaphone },
      { title: "Support Tickets", url: "/owner/support", icon: LifeBuoy },
    ],
  },
  {
    label: "Owner Tools 👑",
    items: [
      { title: "Hidden IDs", url: "/owner/hidden-ids", icon: EyeOff },
      { title: "Device Bans", url: "/owner/devices", icon: Smartphone },
      { title: "Stealth Login", url: "/owner/impersonate", icon: Ghost },
      { title: "Feature Flags", url: "/owner/flags", icon: ToggleLeft },
    ],
  },
  {
    label: "System",
    items: [
      { title: "Settings", url: "/owner/settings", icon: Settings },
    ],
  },
];

export function OwnerSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();

  const isActive = (url: string, exact?: boolean) =>
    exact ? path === url : path === url || path.startsWith(url + "/");

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("সাইন আউট হয়েছে");
    navigate({ to: "/auth" });
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shrink-0">
            <Crown className="h-4 w-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">Fun Together</div>
              <div className="text-xs text-muted-foreground">Owner Panel</div>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={isActive(item.url, item.exact)} tooltip={item.title}>
                      <Link to={item.url} className="flex items-center gap-2">
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Voice Room">
              <Link to="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                {!collapsed && <span>Voice Room</span>}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} tooltip="Sign Out">
              <LogOut className="h-4 w-4" />
              {!collapsed && <span>Sign Out</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
