import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/utils/supabase/admin'

export async function POST(request: Request) {
    try {
        const supabase = await createClient()

        // 1. Authenticate user
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized: You must be logged in to checkout.' }, { status: 401 })
        }

        // 2. Get cart items from request body
        const body = await request.json()
        const { items } = body

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: 'Cart is empty.' }, { status: 400 })
        }

        // Validate quantities
        for (const item of items) {
            if (!Number.isInteger(item.cartQuantity) || item.cartQuantity < 1 || item.cartQuantity > 100) {
                return NextResponse.json({ error: 'Invalid quantity.' }, { status: 400 })
            }
        }

        // 3. Extract product IDs, variant IDs, and quantities
        const cartItems = items.map((item: { id: string; cartQuantity: number; variantId?: string }) => ({
            product_id: item.id,
            user_id: user.id,
            quantity: item.cartQuantity,
            variant_id: item.variantId || null,
        }))

        // 4. Fetch product names in bulk for error reporting and fast lookups
        const productIds = cartItems.map((item: { product_id: string }) => item.product_id)
        const { data: products } = await supabaseAdmin
            .from('products')
            .select('id, name')
            .in('id', productIds)

        const productNameMap = new Map(products?.map(p => [p.id, p.name]) || [])

        // 5. Check availability concurrently for all items using Promise.all
        const stockChecks = await Promise.all(
            cartItems.map(async (item: { product_id: string; quantity: number; variant_id: string | null }) => {
                if (item.variant_id) {
                    // Variant stock check
                    const { data: availableStock, error } = await supabase
                        .rpc('get_available_variant_stock', { v_id: item.variant_id })
                    return { item, availableStock, error }
                }
                // Base product stock check
                const { data: availableStock, error } = await supabase
                    .rpc('get_available_stock', { p_id: item.product_id })
                return { item, availableStock, error }
            })
        )

        for (const check of stockChecks) {
            if (check.error) {
                console.error("Error checking stock for product", check.item.product_id, check.error)
                return NextResponse.json({ error: 'Could not verify stock.' }, { status: 500 })
            }

            if (check.availableStock < check.item.quantity) {
                const productName = productNameMap.get(check.item.product_id) || 'An item'
                return NextResponse.json(
                    { error: `${productName} is out of stock or reserved by another buyer.` },
                    { status: 409 }
                )
            }
        }

        // 6. Clear any existing locks for this user before creating new ones
        //    (prevents lock accumulation if user refreshes the checkout page)
        await supabaseAdmin
            .from('checkout_locks')
            .delete()
            .eq('user_id', user.id)

        // 7. Insert the locks using the Admin client to guarantee RLS bypass
        const { data: locks, error: lockError } = await supabaseAdmin
            .from('checkout_locks')
            .insert(cartItems)
            .select()

        if (lockError) {
            console.error("Failed to insert locks", lockError)
            return NextResponse.json({ error: 'Failed to reserve inventory. Please try again.' }, { status: 500 })
        }

        // 6. Return the earliest expiration time to the client
        // (Since all are inserted at the same time, any `expires_at` works, let's take the first)
        const expiresAt = locks[0].expires_at

        return NextResponse.json({
            message: 'Inventory locked successfully.',
            expiresAt,
            lockedItems: locks
        })

    } catch (error) {
        console.error('Checkout lock error:', error)
        return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
    }
}
