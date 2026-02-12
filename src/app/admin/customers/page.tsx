import { getCustomers } from '@/lib/services/customers'
import { DataTable } from '@/components/ui/data-table'
import { columns } from '@/components/admin/customers/columns'
import { UserRole } from '@/lib/types/user'
import { CustomerDialog } from '@/components/admin/customers/customer-dialog'

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>
}) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const limit = 50 // Increase limit for data table handling
  
  // We fetch customers. 
  // Note: getCustomers supports search via 'q'. 
  // DataTable supports client-side search.
  // For large datasets, server-side is better.
  // But our DataTable implementation is client-side for now (useReactTable with data prop).
  // So we fetch a larger set or all?
  // If we want server-side with DataTable, we need to pass manualPagination, manualSorting etc.
  // Given current DataTable implementation is client-side (no manual* props passed), 
  // we fetch as much as reasonable or stick to server-side search logic if we keep the search param?
  // Let's stick to client-side DataTable features for now for consistency with other tables if data size < 1000.
  // Or, we can use the existing 'q' param for initial filter and client-side for refinement.
  
  // @ts-ignore
  const { data: customers } = await getCustomers({
    search: params.q, // Optional server-side search
    page: 1, // Get all or large page?
    limit: 100 // Let's fetch 100 for now.
  })

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-3xl font-bold tracking-tight">Customers</h2>
           <p className="text-muted-foreground">Manage your customers</p>
        </div>
        <CustomerDialog />
      </div>

      <DataTable 
        columns={columns} 
        data={customers || []} 
        searchKey="full_name"
        filters={[
            {
                columnId: 'role',
                title: 'Role',
                options: [
                    { label: 'Customer', value: 'customer' },
                    { label: 'Seller', value: 'seller' },
                    { label: 'Admin', value: 'admin' },
                    { label: 'Blogger', value: 'blogger' },
                ]
            }
        ]}
      />
    </div>
  )
}
