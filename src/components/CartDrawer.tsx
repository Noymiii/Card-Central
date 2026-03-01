'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { X, ShoppingBag, Trash2, Plus, Minus, Loader2, AlertTriangle } from 'lucide-react'
import { useCartStore } from '@/lib/stores/cart'
import { useRouter } from 'next/navigation'

export default function CartDrawer() {
    const { isOpen, closeCart, items, removeItem, updateQuantity } = useCartStore()
    const cartCount = items.reduce((count, item) => count + item.cartQuantity, 0)
    const cartTotal = items.reduce((total, item) => {
        const unitPrice = item.variantPrice ?? item.price
        return total + (unitPrice * item.cartQuantity)
    }, 0)
    const router = useRouter()

    const [isValidating, setIsValidating] = useState(false)
    const [stockWarnings, setStockWarnings] = useState<string[]>([])

    const handleCheckout = async () => {
        setIsValidating(true)
        setStockWarnings([])

        try {
            const response = await fetch('/api/cart/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items }),
            })

            const data = await response.json()

            if (!response.ok) {
                setStockWarnings(['Could not verify stock. Please try again.'])
                setIsValidating(false)
                return
            }

            if (data.valid) {
                // All stock is good — proceed to checkout
                closeCart()
                router.push('/checkout')
                return
            }

            // Auto-adjust cart based on live stock data
            const warnings: string[] = []

            for (const adj of data.adjustments) {
                if (adj.removed) {
                    removeItem(adj.productId, adj.variantId)
                    warnings.push(`"${adj.name}" is no longer available and was removed from your cart.`)
                } else {
                    updateQuantity(adj.productId, adj.availableStock, adj.variantId)
                    warnings.push(`"${adj.name}" quantity adjusted to ${adj.availableStock} (only ${adj.availableStock} left in stock).`)
                }
            }

            setStockWarnings(warnings)
        } catch {
            setStockWarnings(['Failed to connect to the server. Please try again.'])
        } finally {
            setIsValidating(false)
        }
    }

    const drawerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeCart()
            }
        }

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown)
            document.body.style.overflow = 'hidden'
            // Focus the drawer for accessibility
            setTimeout(() => {
                drawerRef.current?.focus()
            }, 10)
        } else {
            document.body.style.overflow = ''
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.body.style.overflow = ''
        }
    }, [isOpen, closeCart])

    if (!isOpen) return null

    return (
        <div className="relative z-50">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={closeCart}
            />

            {/* Slider */}
            <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
                <div
                    className="w-screen max-w-md transform transition-transform duration-300 ease-in-out"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Shopping Cart"
                    tabIndex={-1}
                    ref={drawerRef}
                    style={{ outline: 'none' }}
                >
                    <div className="flex h-full flex-col bg-white shadow-2xl">

                        {/* Header */}
                        <div className="flex items-start justify-between px-4 py-6 sm:px-6 bg-[#143a24] text-white">
                            <h2 className="text-lg font-bold tracking-wider uppercase flex items-center gap-2">
                                <ShoppingBag className="w-5 h-5" />
                                Your Cart ({cartCount})
                            </h2>
                            <div className="ml-3 flex h-7 items-center">
                                <button
                                    type="button"
                                    className="relative -m-2 p-2 text-gray-300 hover:text-white transition-colors"
                                    onClick={closeCart}
                                >
                                    <span className="sr-only">Close panel</span>
                                    <X className="h-6 w-6" aria-hidden="true" />
                                </button>
                            </div>
                        </div>

                        {/* Stock Warnings */}
                        {stockWarnings.length > 0 && (
                            <div className="px-4 sm:px-6 py-3 bg-amber-50 border-b border-amber-100">
                                <div className="flex items-start gap-2">
                                    <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        {stockWarnings.map((w, i) => (
                                            <p key={i} className="text-xs text-amber-800 font-medium">{w}</p>
                                        ))}
                                        <p className="text-xs text-amber-600 mt-1">Your cart has been updated. Review and try again.</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Cart Items */}
                        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                            {items.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-[#999]">
                                    <ShoppingBag className="w-16 h-16 mb-4 opacity-20" />
                                    <p className="text-lg font-bold">Your cart is empty.</p>
                                    <p className="text-sm mt-2">Looks like you haven&apos;t added any cards yet.</p>
                                    <button
                                        onClick={closeCart}
                                        className="mt-6 text-black border-b-2 border-black font-bold uppercase tracking-widest text-xs pb-1 hover:text-[#143a24] hover:border-[#143a24] transition-colors"
                                    >
                                        Continue Shopping
                                    </button>
                                </div>
                            ) : (
                                <ul role="list" className="-my-6 divide-y divide-gray-200">
                                    {items.map((item) => {
                                        const unitPrice = item.variantPrice ?? item.price
                                        const maxStock = item.variantStock ?? item.stock
                                        const conditionLabel = item.variantCondition ?? item.condition
                                        const cartKey = item.variantId ? `${item.id}::${item.variantId}` : item.id

                                        return (
                                            <li key={cartKey} className="flex py-6">
                                                {/* Item Image */}
                                                <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded border border-gray-200 bg-[#f5f5f5] flex items-center justify-center">
                                                    {item.image_url ? (
                                                        <Image
                                                            src={item.image_url}
                                                            alt={item.name}
                                                            width={96}
                                                            height={96}
                                                            className="h-full w-full object-contain p-2"
                                                        />
                                                    ) : (
                                                        <span className="text-black font-black rotate-[-45deg] tracking-widest text-[10px] opacity-30">OPTCG</span>
                                                    )}
                                                </div>

                                                {/* Item Details */}
                                                <div className="ml-4 flex flex-1 flex-col">
                                                    <div>
                                                        <div className="flex justify-between text-base font-medium text-gray-900">
                                                            <h3 className="line-clamp-2 text-sm font-bold leading-tight">
                                                                {item.name}
                                                            </h3>
                                                            <p className="ml-4 font-black">₱{(unitPrice * item.cartQuantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                                        </div>
                                                        <p className="mt-1 text-xs text-gray-500 uppercase font-bold tracking-widest">
                                                            {item.category} {conditionLabel ? `| ${conditionLabel}` : ''}
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-1 items-end justify-between text-sm">

                                                        {/* Quantity Control */}
                                                        <div className="flex items-center border border-gray-200 rounded">
                                                            <button
                                                                onClick={() => updateQuantity(item.id, item.cartQuantity - 1, item.variantId)}
                                                                className="px-2 py-1 text-gray-500 hover:text-black hover:bg-gray-100 transition-colors"
                                                                disabled={item.cartQuantity <= 1}
                                                            >
                                                                <Minus className="w-3 h-3" />
                                                            </button>
                                                            <span className="px-4 py-1 font-bold text-xs">{item.cartQuantity}</span>
                                                            <button
                                                                onClick={() => updateQuantity(item.id, item.cartQuantity + 1, item.variantId)}
                                                                className="px-2 py-1 text-gray-500 hover:text-black hover:bg-gray-100 transition-colors"
                                                                disabled={item.cartQuantity >= maxStock}
                                                            >
                                                                <Plus className="w-3 h-3" />
                                                            </button>
                                                        </div>

                                                        {/* Remove Button */}
                                                        <div className="flex">
                                                            <button
                                                                type="button"
                                                                onClick={() => removeItem(item.id, item.variantId)}
                                                                className="font-medium text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                        )
                                    })}
                                </ul>
                            )}
                        </div>

                        {/* Footer (Total and Checkout) */}
                        {items.length > 0 && (
                            <div className="border-t border-gray-200 px-4 py-6 sm:px-6 bg-[#fafafa]">
                                <div className="flex justify-between text-base font-bold text-gray-900 mb-4">
                                    <p>Subtotal</p>
                                    <p className="text-xl font-black">₱{cartTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                                <p className="mt-0.5 text-xs text-gray-500 mb-6 font-medium">
                                    Shipping and taxes calculated at checkout.
                                </p>
                                <div className="mt-6">
                                    <button
                                        onClick={handleCheckout}
                                        disabled={isValidating}
                                        className="w-full flex items-center justify-center rounded border border-transparent bg-black px-6 py-4 text-sm font-bold uppercase tracking-widest text-white shadow-sm hover:bg-[#143a24] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {isValidating ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                                Verifying Stock...
                                            </>
                                        ) : (
                                            'Proceed to Checkout'
                                        )}
                                    </button>
                                </div>
                                <div className="mt-6 flex justify-center text-center text-sm text-gray-500">
                                    <p className="flex items-center gap-1">
                                        or
                                        <button
                                            type="button"
                                            className="font-bold text-black border-b border-black uppercase tracking-wider text-xs ml-1 hover:text-[#143a24] hover:border-[#143a24] transition-colors"
                                            onClick={closeCart}
                                        >
                                            Continue Shopping
                                            <span aria-hidden="true"> &rarr;</span>
                                        </button>
                                    </p>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    )
}

