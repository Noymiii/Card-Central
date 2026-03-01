import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabaseAdmin } from '@/utils/supabase/admin'

export async function POST(request: Request) {
    try {
        const rawBody = await request.text()
        const signature = request.headers.get('paymongo-signature')
        const webhookSecret = process.env.PAYMONGO_WEBHOOK_SECRET

        if (!webhookSecret || !signature) {
            console.error("Missing webhook secret or signature")
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Verify PayMongo webhook signature
        // The signature header format: t=timestamp,te=test_signature,li=live_signature
        const parts = signature.split(',')
        let timestamp = ''
        let testSignature = ''
        let liveSignature = ''

        for (const part of parts) {
            const [key, value] = part.split('=')
            if (key === 't') timestamp = value
            if (key === 'te') testSignature = value
            if (key === 'li') liveSignature = value
        }

        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(`${timestamp}.${rawBody}`)
            .digest('hex')

        // Allow either test or live signature to match depending on environment
        if (expectedSignature !== testSignature && expectedSignature !== liveSignature) {
            console.error("Invalid webhook signature")
            return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
        }

        // Prevent Replay Attacks: validate timestamp is within the last 5 minutes
        const timestampAge = Math.floor(Date.now() / 1000) - parseInt(timestamp)
        if (timestampAge > 300) {
            console.error("Stale webhook: payload is older than 5 minutes")
            return NextResponse.json({ error: 'Stale webhook' }, { status: 400 })
        }

        const event = JSON.parse(rawBody)

        // Only process paid checkout sessions
        if (event.data.attributes.type === 'checkout_session.payment.paid') {
            const checkoutSession = event.data.attributes.data.attributes
            const orderId = checkoutSession.reference_number // We saved order ID here

            if (!orderId) {
                console.error("No order ID found in reference_number")
                return NextResponse.json({ error: 'Malformed payload' }, { status: 400 })
            }

            // Check if order was already processed (idempotency guard)
            const { data: existingOrder } = await supabaseAdmin
                .from('orders')
                .select('status')
                .eq('id', orderId)
                .single()

            if (existingOrder?.status === 'Paid' || existingOrder?.status === 'Shipped') {
                console.log(`Order ${orderId} already processed, skipping.`)
                return NextResponse.json({ received: true })
            }

            // 1. Update Order Status
            const { error: updateError } = await supabaseAdmin
                .from('orders')
                .update({
                    status: 'Paid',
                    updated_at: new Date().toISOString()
                })
                .eq('id', orderId)

            if (updateError) {
                console.error("Failed to update order status", updateError)
                return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
            }

            // 2. Atomically deduct stock for each item
            // Requires this RPC in Supabase SQL Editor:
            //   CREATE OR REPLACE FUNCTION deduct_stock(p_id UUID, qty INT)
            //   RETURNS void AS $$
            //   BEGIN
            //     UPDATE products SET stock = GREATEST(0, stock - qty) WHERE id = p_id;
            //   END;
            //   $$ LANGUAGE plpgsql;
            const { data: orderItems, error: fetchItemsError } = await supabaseAdmin
                .from('order_items')
                .select('product_id, variant_id, quantity')
                .eq('order_id', orderId)

            if (fetchItemsError || !orderItems) {
                console.error("Failed to fetch order items to deduct stock", fetchItemsError)
            } else {
                await Promise.all(
                    orderItems.map(async (item: { product_id: string; variant_id: string | null; quantity: number }) => {
                        if (item.variant_id) {
                            // Deduct from variant stock
                            const { error: rpcError } = await supabaseAdmin
                                .rpc('deduct_variant_stock', { v_id: item.variant_id, qty: item.quantity })
                            if (rpcError) {
                                console.error(`Failed to deduct variant stock for ${item.variant_id}`, rpcError)
                            }
                        } else {
                            // Deduct from base product stock
                            const { error: rpcError } = await supabaseAdmin
                                .rpc('deduct_stock', { p_id: item.product_id, qty: item.quantity })
                            if (rpcError) {
                                console.error(`Failed to deduct stock for ${item.product_id}`, rpcError)
                            }
                        }
                    })
                )
            }

            // 4. (Optional) We could delete the checkout_locks here, but they auto-expire anyway

            console.log(`Successfully processed payment for order ${orderId}`)
        }

        return NextResponse.json({ received: true })

    } catch (error) {
        console.error('Webhook error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
