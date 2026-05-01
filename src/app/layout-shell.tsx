"use client"

import { SessionProvider, useSession } from "next-auth/react"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { usePathname } from "next/navigation"
import { Loader2 } from "lucide-react"

/**
 * LayoutShell acts as the global wrapper for the application.
 * It provides the Session context for NextAuth and manages the UI structure.
 */
export function LayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <InnerShell>{children}</InnerShell>
    </SessionProvider>
  )
}

function InnerShell({ children }: { children: React.ReactNode }) {
  const { status } = useSession()
  const pathname = usePathname()

  // 1. Handle the "Checking Auth" state to prevent UI flickering
  if (status === "loading") {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500">Initializing LogiTrack Pro...</p>
        </div>
      </div>
    )
  }

  // 2. Do not show the Sidebar/Navigation on the login page
  if (pathname === "/login") {
    return <div className="min-h-screen w-full bg-slate-100">{children}</div>
  }

  // 3. Main Dashboard Layout (Sidebar + Content Area)
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/50">
        {/* The Sidebar component we built with role-filtering logic */}
        <AppSidebar />
        
        <main className="flex-1 flex flex-col p-4 md:p-6 overflow-x-hidden">
          {/* Header Area with the Sidebar toggle button */}
          <header className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="h-9 w-9 border shadow-sm bg-white hover:bg-slate-50" />
              <div className="h-6 w-px bg-slate-200" /> 
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                LMS Portal v1.0
              </span>
            </div>
            
            {/* Optional: Add a Global Search or Notifications here later */}
          </header>

          {/* Actual Page Content */}
          <div className="flex-1">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}