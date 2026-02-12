import { ProductForm } from '@/components/admin/product-form'

export default function NewProductPage() {
  return (
    <div className="container mx-auto py-10 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Create Product</h1>
        <p className="text-muted-foreground">Add a new product to your catalog</p>
      </div>
      
      <ProductForm />
    </div>
  )
}
