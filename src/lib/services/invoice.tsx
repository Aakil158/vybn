
import { renderToBuffer } from '@react-pdf/renderer';
import { InvoiceTemplate } from '@/lib/pdf/invoice-template';
import { createClient } from '@/utils/supabase/server';
import { Order } from '@/lib/types/order';
import { Buffer } from 'buffer';
import React from 'react';

export async function generateInvoicePDF(order: Order, settings: any): Promise<Buffer> {
  // @ts-ignore
  return await renderToBuffer(<InvoiceTemplate order={order} settings={settings} />);
}

export async function uploadInvoiceToStorage(orderId: string, userId: string, pdfBuffer: Buffer): Promise<string | null> {
  const supabase = await createClient();
  const timestamp = Date.now();
  // Format: userId/orderId_timestamp.pdf
  const fileName = `${userId}/${orderId}_${timestamp}.pdf`;

  const { error } = await supabase.storage
    .from('invoices')
    .upload(fileName, pdfBuffer, {
      contentType: 'application/pdf',
      upsert: true
    });

  if (error) {
    console.error('Error uploading invoice:', error);
    return null;
  }

  return fileName;
}

export async function getInvoiceUrl(filePath: string): Promise<string | null> {
  const supabase = await createClient();

  // Bucket is public — use getPublicUrl for permanent, non-expiring links
  const { data } = supabase.storage
    .from('invoices')
    .getPublicUrl(filePath);

  return data?.publicUrl || null;
}
