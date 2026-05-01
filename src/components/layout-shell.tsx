"use client"

import { useSession, SessionProvider } from "next-auth/react"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { usePathname } from "next/navigation"

export function LayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <InnerShell>{children}</InnerShell>
    </SessionProvider>
  )
}

function InnerShell({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const pathname = usePathname()

  if (status === "loading") return <div>Loading System...</div>
  if (pathname === "/login") return <>{children}</>

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <main className="flex-1 p-6">
          <SidebarTrigger className="mb-4" />
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}