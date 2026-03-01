import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { supabaseAdmin } from '@/utils/supabase/admin'

export async function POST(request: Request) {
    try {
        // Authenticate — prevent anonymous stock enumeration
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { items } = body

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ valid: true, adjustments: [] })
        }

        // Validate quantities
        for (const item of items) {
            if (!Number.isInteger(item.cartQuantity) || item.cartQuantity < 1 || item.cartQuantity > 100) {
                return NextResponse.json({ error: 'Invalid quantity.' }, { status: 400 })
            }
        }

        const productIds = items.map((item: { id: string }) => item.id)

        const { data: products, error } = await supabaseAdmin
            .from('products')
            .select('id, name, stock')
            .in('id', productIds)

        if (error || !products) {
            console.error('Stock validation error', error)
            return NextResponse.json({ error: 'Could not verify stock.' }, { status: 500 })
        }

        const stockMap = new Map(products.map(p => [p.id, p]))

        const adjustments: {
            productId: string
            variantId?: string
            name: string
            requestedQty: number
            availableStock: number
            removed: boolean
        }[] = []

        // Separate items into variant and non-variant
        const variantItems = items.filter((item: { variantId?: string }) => item.variantId)
        const baseItems = items.filter((item: { variantId?: string }) => !item.variantId)

        // Validate variant stock
        for (const item of variantItems as { id: string; variantId: string; cartQuantity: number }[]) {
            const { data: variant } = await supabaseAdmin
                .from('product_variants')
                .select('id, stock, condition, product_id')
                .eq('id', item.variantId)
                .single()

            const productName = stockMap.get(item.id)?.name || 'Unknown Product'

            if (!variant) {
                adjustments.push({
                    productId: item.id,
                    variantId: item.variantId,
                    name: productName,
                    requestedQty: item.cartQuantity,
                    availableStock: 0,
                    removed: true,
                })
                continue
            }

            if (variant.stock === 0) {
                adjustments.push({
                    productId: item.id,
                    variantId: item.variantId,
                    name: `${productName} (${variant.condition})`,
                    requestedQty: item.cartQuantity,
                    availableStock: 0,
                    removed: true,
                })
            } else if (item.cartQuantity > variant.stock) {
                adjustments.push({
                    productId: item.id,
                    variantId: item.variantId,
                    name: `${productName} (${variant.condition})`,
                    requestedQty: item.cartQuantity,
                    availableStock: variant.stock,
                    removed: false,
                })
            }
        }

        // Validate base product stock (non-variant items)
        for (const item of baseItems as { id: string; cartQuantity: number }[]) {
            const dbProduct = stockMap.get(item.id)

            if (!dbProduct) {
                adjustments.push({
                    productId: item.id,
                    name: 'Unknown Product',
                    requestedQty: item.cartQuantity,
                    availableStock: 0,
                    removed: true,
                })
                continue
            }

            if (dbProduct.stock === 0) {
                adjustments.push({
                    productId: item.id,
                    name: dbProduct.name,
                    requestedQty: item.cartQuantity,
                    availableStock: 0,
                    removed: true,
                })
            } else if (item.cartQuantity > dbProduct.stock) {
                adjustments.push({
                    productId: item.id,
                    name: dbProduct.name,
                    requestedQty: item.cartQuantity,
                    availableStock: dbProduct.stock,
                    removed: false,
                })
            }
        }

        return NextResponse.json({
            valid: adjustments.length === 0,
            adjustments,
        })
    } catch (error) {
        console.error('Cart validation error:', error)
        return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
    }
}
