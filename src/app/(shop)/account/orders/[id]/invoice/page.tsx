
import { createClient } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { format } from 'date-fns'
import Image from 'next/image'

interface InvoicePageProps {
    params: Promise<{
        id: string
    }>
}

export default async function InvoicePage({ params }: InvoicePageProps) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { id } = await params

    // Fetch Order
    const { data: order, error } = await supabase
        .from('orders')
        .select(`
      *,
      order_items (
        *,
        product:products (
          id,
          product_media (url, alt_text, is_featured)
        )
      ),
      shipping_address:addresses!shipping_address_id (*)
    `)
        .eq('id', id)
        // .eq('user_id', user.id) // Allow admins to view if needed, but for now stick to user own orders
        .single()

    if (error || !order) {
        notFound()
    }

    // Fetch Store Settings
    const { data: settings } = await supabase
        .from('settings')
        .select('*')
        .in('key', ['store_name', 'store_address', 'store_email', 'store_phone'])

    const storeName = settings?.find(s => s.key === 'store_name')?.value || 'VYBN Fashion'
    const storeAddress = settings?.find(s => s.key === 'store_address')?.value || {}
    const storeEmail = settings?.find(s => s.key === 'store_email')?.value || 'support@vybn.com'
    const storePhone = settings?.find(s => s.key === 'store_phone')?.value || ''

    // Format Address
    const formattedStoreAddress = [
        storeAddress.line1,
        storeAddress.line2,
        storeAddress.city,
        storeAddress.state,
        storeAddress.pincode,
        storeAddress.country
    ].filter(Boolean).join(', ')

    return (
        <div className="min-h-screen bg-[#fdfbf7] text-black font-serif p-8 md:p-16 print:p-0 print:bg-white">
            <div className="max-w-4xl mx-auto border border-black p-8 md:p-12 relative bg-[#fdfbf7] print:border-none print:shadow-none shadow-2xl">

                {/* Geometric Decoration (Top Right) */}
                <div className="absolute top-0 right-0 w-32 h-32 md:w-48 md:h-48 overflow-hidden pointer-events-none opacity-20 print:hidden">
                    <svg viewBox="0 0 100 100" className="w-full h-full text-black fill-current">
                        <path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" />
                    </svg>
                </div>

                {/* Header */}
                <div className="flex justify-between items-start border-b-2 border-black pb-8 mb-8">
                    <div className="w-1/2">
                        <div className="bg-black text-white w-24 h-24 flex items-center justify-center rounded-full mb-4">
                            {/* Logo Placeholder */}
                            <span className="font-sans text-4xl font-bold tracking-tighter italic">V</span>
                        </div>
                    </div>
                    <div className="text-right">
                        <h1 className="text-6xl font-serif mb-2">Invoice</h1>
                        <p className="font-sans font-bold text-lg uppercase tracking-wider">
                            INVOICE #{order.order_number}
                        </p>
                        <p className="font-sans text-sm text-gray-600">
                            {format(new Date(order.created_at), 'dd - MM - yyyy')}
                        </p>
                    </div>
                </div>

                {/* Invoice To */}
                <div className="mb-12 flex justify-between">
                    <div>
                        <h3 className="font-serif italic text-xl mb-2">invoice to:</h3>
                        <div className="font-sans text-sm leading-relaxed text-gray-800">
                            <p className="font-bold text-lg mb-1">{order.customer_name}</p>
                            {order.shipping_address && (
                                <>
                                    <p>{order.shipping_address.address_line1}</p>
                                    {order.shipping_address.address_line2 && <p>{order.shipping_address.address_line2}</p>}
                                    <p>{order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.pincode}</p>
                                    <p>{order.shipping_address.phone}</p>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="text-right">
                        <h3 className="font-serif italic text-xl mb-2">from:</h3>
                        <div className="font-sans text-sm leading-relaxed text-gray-800">
                            <p className="font-bold text-lg mb-1">{typeof storeName === 'string' ? storeName : 'VYBN'}</p>
                            <p className="max-w-[200px] ml-auto">{formattedStoreAddress}</p>
                            <p>{typeof storeEmail === 'string' ? storeEmail : ''}</p>
                            <p>{typeof storePhone === 'string' ? storePhone : ''}</p>
                        </div>
                    </div>
                </div>

                {/* Items Table */}
                <div className="mb-8">
                    <table className="w-full font-sans">
                        <thead>
                            <tr className="border-[1.5px] border-black">
                                <th className="py-3 px-4 text-left font-bold border-r-[1.5px] border-black text-sm uppercase tracking-wider w-1/2">Description</th>
                                <th className="py-3 px-4 text-center font-bold border-r-[1.5px] border-black text-sm uppercase tracking-wider">Price</th>
                                <th className="py-3 px-4 text-center font-bold border-r-[1.5px] border-black text-sm uppercase tracking-wider">Qty</th>
                                <th className="py-3 px-4 text-center font-bold text-sm uppercase tracking-wider">Total</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {order.order_items.map((item: any) => (
                                <tr key={item.id}>
                                    <td className="py-4 px-4 text-left border-b border-gray-200">
                                        <p className="font-bold">{item.product_name}</p>
                                        <p className="text-xs text-gray-500">
                                            {item.variant_attributes && Object.values(item.variant_attributes).join(' / ')}
                                        </p>
                                    </td>
                                    <td className="py-4 px-4 text-center border-b border-gray-200">
                                        ₹{item.unit_price.toLocaleString('en-IN')}
                                    </td>
                                    <td className="py-4 px-4 text-center border-b border-gray-200">
                                        {item.quantity}
                                    </td>
                                    <td className="py-4 px-4 text-center border-b border-gray-200 font-medium">
                                        ₹{item.line_total.toLocaleString('en-IN')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Totals */}
                <div className="flex justify-end mb-16">
                    <div className="w-1/2 md:w-1/3">
                        <div className="flex justify-between py-2 font-sans text-sm font-bold">
                            <span>Sub Total</span>
                            <span>₹{order.subtotal.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between py-2 font-sans text-sm font-bold border-b border-black mb-2">
                            <span>Tax</span>
                            <span>₹{order.tax_amount?.toLocaleString('en-IN') || '0'}</span>
                        </div>
                        <div className="flex justify-between py-3 bg-black text-white px-4 font-sans font-bold text-lg items-center">
                            <span>Total</span>
                            <span>₹{order.total_amount.toLocaleString('en-IN')}</span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="grid md:grid-cols-2 gap-12 items-end">
                    <div>
                        <h4 className="font-bold font-sans text-sm mb-2 uppercase">Payment details</h4>
                        <p className="font-sans text-sm text-gray-600 mb-1"><span className="font-medium">Method:</span> {order.payment_method?.toUpperCase()}</p>
                        {order.payment_method === 'razorpay' && (
                            <p className="font-sans text-sm text-gray-600 mb-1"><span className="font-medium">Transaction ID:</span> {order.razorpay_payment_id}</p>
                        )}

                        <h4 className="font-bold font-sans text-sm mt-6 mb-2 uppercase">Terms and Conditions</h4>
                        <p className="font-serif italic text-sm text-gray-600 leading-relaxed">
                            Thank you for shopping with VYBN. <br />
                            Returns are accepted within {settings?.find(s => s.key === 'return_window_days')?.value || 7} days of delivery.
                            Please retain this invoice for any returns or exchanges.
                            <br /><br />
                            Quis ipsum suspendisse ultrices gravida.
                        </p>
                    </div>

                    <div className="text-center">
                        <div className="border-t border-black pt-2 w-48 ml-auto mr-auto">
                            <p className="font-serif italic font-bold">Authorized Sign</p>
                        </div>
                    </div>
                </div>

                {/* Geometric Decoration (Bottom Left) */}
                <div className="absolute bottom-0 left-0 w-48 h-48 overflow-hidden pointer-events-none opacity-10 -ml-12 -mb-12 print:hidden">
                    <svg viewBox="0 0 100 100" className="w-full h-full text-black fill-current transform rotate-45">
                        <path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" />
                    </svg>
                </div>


                {/* Web Footer */}
                <div className="bg-black text-white absolute bottom-0 left-0 right-0 h-12 flex items-center justify-between px-8 text-xs font-sans print:bg-black print:text-white mt-12 transform translate-y-full">
                    <p>www.vybn.com</p>
                    <div className="flex gap-4">
                        <span>@vybnfashion</span>
                    </div>
                </div>

            </div>
            <script
                dangerouslySetInnerHTML={{
                    __html: `
            window.onload = function() {
              setTimeout(() => {
                window.print();
              }, 500);
            }
          `
                }}
            />
        </div>
    )
}
