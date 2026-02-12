
import { createClient } from '../../../../../utils/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { getOrderById } from '../../../../../lib/services/orders'
import { renderToBuffer } from '@react-pdf/renderer'
import { InvoiceTemplate } from '../../../../../lib/pdf/invoice-template'

import path from 'path'
import fs from 'fs'

interface Params {
  params: Promise<{
    id: string
  }>
}

export async function GET(request: NextRequest, { params }: Params) {
  const { id } = await params
  const supabase = await createClient()

  // Verify User
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Fetch Order
  const order = await getOrderById(id)
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  // Check if Invoice exists in Storage (using DB record or fallback)
  let filePath = order.invoice_url

  if (filePath) {
    const { data: fileData, error: fileError } = await supabase.storage
      .from('invoices')
      .download(filePath)

    if (fileData) {
      return new NextResponse(fileData, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="Invoice-${order.order_number}.pdf"`,
        },
      })
    }
  }

  // If not found in DB or storage download failed, Generate & Upload
  console.log('Invoice not found, generating...')

  // Fetch Settings
  const { data: settings } = await supabase
    .from('settings')
    .select('*')
    .in('key', ['store_name', 'store_address', 'store_email', 'store_phone', 'return_window_days'])

  const logoPath = path.join(process.cwd(), 'public', 'website-logo-BG-LESS.png')
  const logoBuffer = fs.readFileSync(logoPath)
  const logoUrl = `data:image/png;base64,${logoBuffer.toString('base64')}`

  // Generate PDF
  // @ts-ignore
  const pdfBuffer = await renderToBuffer(<InvoiceTemplate order={order} settings={settings} logoUrl={logoUrl} />)

  // Upload to Storage
  // Use order.user_id for path. Fallback to 'guest' if null.
  const userId = order.user_id || 'guest'
  const timestamp = Date.now()
  filePath = `${userId}/${order.id}_${timestamp}.pdf`

  await supabase.storage
    .from('invoices')
    .upload(filePath, pdfBuffer, {
      contentType: 'application/pdf',
      upsert: true
    })

  // Update order with new path
  await supabase.from('orders').update({ invoice_url: filePath }).eq('id', order.id)

  // @ts-ignore
  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="Invoice-${order.order_number}.pdf"`,
    },
  })
}
