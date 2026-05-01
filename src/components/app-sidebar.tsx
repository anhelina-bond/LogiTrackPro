"use client"

import { 
  LayoutDashboard, 
  Package, 
  Truck, 
  Users, 
  MapPin, 
  Settings,
  LogOut, 
  ChevronsUpDown,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"


const allItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, roles: ["Admin", "Dispatcher", "Operator", "Driver"] },
  { title: "Shipments", url: "/shipments", icon: Package, roles: ["Admin", "Dispatcher", "Operator"] },
  { title: "Dispatch", url: "/dispatch", icon: MapPin, roles: ["Admin", "Dispatcher", "Operator"] },
  { title: "Shipments", url: "/driver-tasks", icon: Package, roles: ["Driver"] },
  { title: "Fleet Management", url: "/fleet", icon: Truck, roles: ["Admin", "Dispatcher", "Operator"] },
  { title: "Staff & Drivers", url: "/staff", icon: Users, roles: ["Admin"] },
  { title: "Settings", url: "/settings", icon: Settings, roles: ["Admin", "Dispatcher", "Operator", "Driver"] },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const user = session?.user as any
  const role = user?.role

  // Filter items based on the user's current role
  const filteredItems = allItems.filter(item => role && item.roles.includes(role))

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-bold text-blue-600 mb-4">
            LogiTrack Pro
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src="https://github.com/shadcn.png" alt={role || "User"} />
                    <AvatarFallback className="rounded-lg">{role?.slice(0,2).toUpperCase() || "LT"}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{role} User</span>
                    <span className="truncate text-xs text-muted-foreground">
                        {role === "Admin" ? "System Master" : role === "Dispatcher" ? "Operator" : "Field Personnel"}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="right"
                align="end"
                sideOffset={10}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage src="https://github.com/shadcn.png" />
                      <AvatarFallback>{role?.slice(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">{role} Account</span>
                      <span className="truncate text-xs text-muted-foreground">{role?.toLowerCase()}@logitrack.pro</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuItem>View Details</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {/* CONNECT LOGOUT HERE */}
                <DropdownMenuItem 
                  className="text-red-600 focus:text-red-600 cursor-pointer" 
                  onClick={() => signOut()}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}