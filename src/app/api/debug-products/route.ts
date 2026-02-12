import { NextResponse, NextRequest } from 'next/server'
import { getProducts } from '@/lib/services/products'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const q = searchParams.get('q') || undefined
    const attrStr = searchParams.get('attr')
    const attributes = attrStr ? JSON.parse(attrStr) : undefined

    console.log(`Starting getProducts debug. q=${q}, attr=${attrStr}`)
    
    const result = await getProducts({ search: q, attributes })
    
    return NextResponse.json({ 
        success: true, 
        params: { q, attributes },
        count: result.count, 
        sample: result.data.slice(0, 1) 
    })
  } catch (error: any) {
    console.error('getProducts failed:', error)
    return NextResponse.json({ 
        success: false, 
        error: String(error), 
        details: error,
        stack: error.stack,
        message: error.message,
        code: error.code
    }, { status: 500 })
  }
}
