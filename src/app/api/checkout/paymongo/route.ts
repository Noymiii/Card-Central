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

        // 2. Parse request body
        const body = await request.json()
        const { items, contactDetails, shippingAddress } = body

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: 'Cart is empty.' }, { status: 400 })
        }

        // Validate contact details server-side (client validation can be bypassed)
        if (!contactDetails?.firstName?.trim() || !contactDetails?.lastName?.trim() || !contactDetails?.email?.trim()) {
            return NextResponse.json({ error: 'Missing contact information (first name, last name, and email are required).' }, { status: 400 })
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(contactDetails.email.trim())) {
            return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 })
        }

        if (!shippingAddress?.trim() || shippingAddress.trim().length < 10) {
            return NextResponse.json({ error: 'A valid shipping address is required (at least 10 characters).' }, { status: 400 })
        }

        // Validate quantities Server-Side
        for (const item of items) {
            if (!Number.isInteger(item.cartQuantity) || item.cartQuantity < 1 || item.cartQuantity > 100) {
                return NextResponse.json({ error: 'Invalid quantity.' }, { status: 400 })
            }
        }

        // 3. Fetch authoritative prices from the database using a single query
        const productIds = items.map((item: { id: string }) => item.id)
        const { data: dbProducts, error: dbError } = await supabaseAdmin
            .from('products')
            .select('id, name, price')
            .in('id', productIds)

        if (dbError || !dbProducts || dbProducts.length !== productIds.length) {
            console.error("Database price fetch error or missing items", dbError)
            return NextResponse.json({ error: 'Could not verify product catalog. Some items may no longer exist.' }, { status: 400 })
        }

        // Create a map for quick price/name lookups
        const productMap = new Map(dbProducts.map(p => [p.id, p]))

        // For variant items, fetch variant prices
        const variantIds = items
            .filter((item: { variantId?: string }) => item.variantId)
            .map((item: { variantId: string }) => item.variantId)

        const variantMap = new Map<string, { price: number; condition: string }>()
        if (variantIds.length > 0) {
            const { data: variants } = await supabaseAdmin
                .from('product_variants')
                .select('id, price, condition')
                .in('id', variantIds)

            if (variants) {
                for (const v of variants) {
                    variantMap.set(v.id, { price: v.price, condition: v.condition })
                }
            }
        }

        let totalAmount = 0
        const lineItems = items.map((clientItem: { id: string; cartQuantity: number; variantId?: string; description?: string }) => {
            const dbProduct = productMap.get(clientItem.id)
            if (!dbProduct) throw new Error("Product missing unexpectedly")

            // Use variant price if variant exists, otherwise base product price
            const variantData = clientItem.variantId ? variantMap.get(clientItem.variantId) : null
            const unitPrice = variantData ? variantData.price : dbProduct.price
            const itemName = variantData
                ? `${dbProduct.name} (${variantData.condition})`
                : dbProduct.name

            const amount = Math.round(unitPrice * 100)
            totalAmount += amount * clientItem.cartQuantity

            return {
                amount: amount,
                currency: 'PHP',
                description: clientItem.description || itemName,
                name: itemName,
                quantity: clientItem.cartQuantity,
            }
        })

        // 4. Create Order in Supabase with 'Pending Gateway' status
        const { data: order, error: orderError } = await supabaseAdmin
            .from('orders')
            .insert({
                user_id: user.id,
                status: 'Pending Gateway',
                payment_method: 'PayMongo',
                total_amount: totalAmount / 100, // Store in regular PHP
            })
            .select()
            .single()

        if (orderError) {
            console.error('Failed to create order', orderError)
            return NextResponse.json({ error: `Failed to create order in database: ${orderError.message || JSON.stringify(orderError)}` }, { status: 500 })
        }

        // 5. Insert Order Items using true DB prices
        const orderItems = items.map((item: { id: string; cartQuantity: number; variantId?: string }) => {
            const dbProduct = productMap.get(item.id)!
            const variantData = item.variantId ? variantMap.get(item.variantId) : null
            return {
                order_id: order.id,
                product_id: item.id,
                variant_id: item.variantId || null,
                quantity: item.cartQuantity,
                price_at_time: variantData ? variantData.price : dbProduct.price
            }
        })

        const { error: itemsError } = await supabaseAdmin
            .from('order_items')
            .insert(orderItems)

        if (itemsError) {
            console.error('Failed to insert order items', itemsError)
            // Ideally we'd rollback the order creation here, but we'll leave it for MVP
        }

        // NOTE: Stock deduction is handled by the webhook handler (/api/webhooks/paymongo)
        // after payment is confirmed. Do NOT deduct stock here to avoid double-deduction.

        // 6. Call PayMongo API to create Checkout Session
        const paymongoSecretKey = process.env.PAYMONGO_SECRET_KEY

        if (!paymongoSecretKey) {
            console.error("Missing PAYMONGO_SECRET_KEY")
            return NextResponse.json({ error: 'Payment gateway configuration error.' }, { status: 500 })
        }

        const options = {
            method: 'POST',
            headers: {
                accept: 'application/json',
                'content-type': 'application/json',
                authorization: `Basic ${Buffer.from(paymongoSecretKey + ':').toString('base64')}`
            },
            body: JSON.stringify({
                data: {
                    attributes: {
                        billing: {
                            name: `${contactDetails.firstName} ${contactDetails.lastName}`,
                            email: contactDetails.email,
                            address: {
                                line1: shippingAddress
                            }
                        },
                        send_email_receipt: true,
                        show_description: true,
                        show_line_items: true,
                        line_items: lineItems,
                        payment_method_types: ['gcash', 'paymaya', 'card'],
                        reference_number: order.id, // Store order ID as reference
                        success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/success?order=${order.id}`,
                        cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout`
                    }
                }
            })
        }

        const paymongoResponse = await fetch('https://api.paymongo.com/v1/checkout_sessions', options)
        const paymongoData = await paymongoResponse.json()

        if (!paymongoResponse.ok) {
            console.error('PayMongo API Error', paymongoData)
            // Clean up the orphaned order so it doesn't pollute the admin dashboard
            await supabaseAdmin.from('order_items').delete().eq('order_id', order.id)
            await supabaseAdmin.from('orders').delete().eq('id', order.id)
            return NextResponse.json({ error: 'Failed to initialize payment gateway.' }, { status: 500 })
        }

        // 7. Update order with PayMongo Checkout Session ID
        await supabaseAdmin
            .from('orders')
            .update({ payment_reference: paymongoData.data.id })
            .eq('id', order.id)

        // Return the checkout URL to redirect the user
        return NextResponse.json({ checkoutUrl: paymongoData.data.attributes.checkout_url })

    } catch (error) {
        console.error('PayMongo checkout error:', error)
        return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
    }
}
