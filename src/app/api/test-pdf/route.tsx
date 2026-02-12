
import { NextResponse } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { InvoiceTemplate } from '@/lib/pdf/invoice-template'
import { Order } from '@/lib/types/order'
import React from 'react'

import path from 'path'
import fs from 'fs'

export async function GET() {
    console.log('Starting Full Invoice PDF generation test...')

    try {
        const mockOrder: Order = {
            id: 'test-order-id',
            order_number: 'ORD-TEST-001',
            created_at: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            updated_at: new Date().toISOString(),
            order_status: 'confirmed',
            payment_status: 'pending',
            payment_method: 'cod',
            order_source: 'online',
            subtotal: 699,
            shipping_cost: 0,
            tax_amount: 50,
            discount_amount: 0,
            coupon_discount: 0,
            total_amount: 699,
            customer_name: 'hemanth kumar',
            customer_email: 'hemanthkmrms@gmail.com',
            customer_phone: '6369291453',
            user: {
                full_name: 'Test User (DB Relation)',
                email: 'hemanthkmrms@gmail.com',
                phone: '6369291453'
            },
            shipping_address: {
                full_name: 'hemanth kumar - FROM DB Relation',
                address_line1: 'No.990, TNHB Main Rd',
                address_line2: 'TNHB Colony',
                city: 'chennai',
                state: 'Tamil Nadu',
                pincode: '600042',
                phone: '6369291453',
                email: 'hemanthkmrms@gmail.com',
            },
            billing_address: {
                full_name: 'hemanth kumar - FROM DB Relation',
                address_line1: 'No.990, TNHB Main Rd',
                address_line2: 'TNHB Colony',
                city: 'chennai',
                state: 'Tamil Nadu',
                pincode: '600042',
                phone: '6369291453',
                email: 'hemanthkmrms@gmail.com',
            },
            items: [
                {
                    id: 'item-1',
                    order_id: 'test-order-id',
                    product_id: 'prod-1',
                    product_name: "Men's Oversized Drop Shoulder T-Shirt - HIP HOP in Color Sage green",
                    variant_attributes: { Size: 'L', Color: 'Sage Green' },
                    quantity: 1,
                    unit_price: 699,
                    line_total: 699,
                    discount_per_unit: 0,
                    created_at: new Date().toISOString()
                }
            ]
        }



        // ...

        const mockSettings: any[] = []
        const logoPath = path.join(process.cwd(), 'public', 'website-logo-BG-LESS.png')
        const logoBuffer = fs.readFileSync(logoPath)
        const logoUrl = `data:image/png;base64,${logoBuffer.toString('base64')}`

        console.log('Rendering Full Invoice PDF to buffer...')
        // @ts-ignore
        const pdfBuffer = await renderToBuffer(<InvoiceTemplate order={mockOrder} settings={mockSettings} logoUrl={logoUrl} />)
        console.log('Full Invoice PDF generated successfully, size:', pdfBuffer.length)

        return NextResponse.json({ success: true, size: pdfBuffer.length })
    } catch (error) {
        console.error('Full Invoice PDF Generation Test Failed:', error)
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
    }
}
