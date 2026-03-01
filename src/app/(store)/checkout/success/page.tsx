'use client'

import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCartStore } from '@/lib/stores/cart'
import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

function SuccessContent() {
    const searchParams = useSearchParams()
    const orderId = searchParams.get('order')
    const { clearCart, items } = useCartStore()

    useEffect(() => {
        // Clear the cart when the user lands on the success page
        if (items.length > 0) {
            clearCart()
        }
    }, [clearCart, items])

    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center bg-background px-4 text-center">
            <CheckCircle className="w-20 h-20 text-green-500 mb-6" />

            <h1 className="text-3xl font-black uppercase tracking-widest text-black mb-2">
                Payment Successful!
            </h1>

            <p className="text-gray-600 max-w-md mb-2">
                Thank you for your purchase. We&apos;ve received your order and are processing it now.
            </p>

            {orderId && (
                <div className="bg-white px-6 py-4 rounded-lg shadow-sm border border-gray-100 mb-8 inline-block">
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Order Reference</p>
                    <p className="font-mono text-sm tracking-wider text-black">{orderId}</p>
                </div>
            )}

            <div className="flex gap-4 mt-4">
                <Link href="/catalog" className="px-8 py-4 bg-black text-white font-bold uppercase tracking-widest text-xs hover:bg-[#143a24] transition-colors shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                    Continue Shopping
                </Link>
            </div>
        </div>
    )
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-[70vh] flex items-center justify-center bg-background">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="w-20 h-20 bg-gray-200 rounded-full mb-6"></div>
                    <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-48"></div>
                </div>
            </div>
        }>
            <SuccessContent />
        </Suspense>
    )
}
