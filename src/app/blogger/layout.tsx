import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AdminHeader } from "@/components/admin/admin-header"

export default function BloggerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-muted/40">
      {/* Sidebar - Positioned Fixed */}
      <AdminSidebar className="fixed inset-y-0 left-0 z-50" />
      
      {/* Main Content Wrapper */}
      <div className="flex flex-col md:pl-72 min-h-screen transition-all">
        <AdminHeader />
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
            {children}
        </main>
      </div>
    </div>
  )
}
