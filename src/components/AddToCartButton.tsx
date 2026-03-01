'use client'

import { useState } from 'react'
import { ShoppingCart, Minus, Plus, Check } from 'lucide-react'
import { useCartStore } from '@/lib/stores/cart'
import { type Product } from '@/lib/data/products'

interface VariantInfo {
    id: string
    condition: string
    price: number
    stock: number
}

export default function AddToCartButton({
    product,
    variant,
}: {
    product: Product
    variant?: VariantInfo
}) {
    const [quantity, setQuantity] = useState(1)
    const [justAdded, setJustAdded] = useState(false)
    const addItem = useCartStore((state) => state.addItem)

    // Use variant data if provided, otherwise fall back to product base
    const activePrice = variant ? variant.price : product.price
    const activeStock = variant ? variant.stock : product.stock
    const isOutOfStock = activeStock <= 0

    const handleAdd = () => {
        addItem(product, quantity, variant)
        setJustAdded(true)
        setTimeout(() => setJustAdded(false), 2000)
    }

    if (isOutOfStock) {
        return (
            <button
                disabled
                className="w-full bg-gray-200 text-gray-400 font-semibold text-sm py-4 rounded-xl cursor-not-allowed flex items-center justify-center gap-2"
            >
                Sold Out
            </button>
        )
    }

    return (
        <div className="flex flex-col gap-3">
            {/* Quantity Selector */}
            <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Qty</span>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="px-3 py-2.5 text-gray-500 hover:text-[#1a1a2e] hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-5 py-2.5 font-bold text-sm text-[#1a1a2e] min-w-[50px] text-center border-x border-gray-200 bg-gray-50/50">
                        {quantity}
                    </span>
                    <button
                        onClick={() => setQuantity(Math.min(activeStock, quantity + 1))}
                        disabled={quantity >= activeStock}
                        className="px-3 py-2.5 text-gray-500 hover:text-[#1a1a2e] hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <Plus className="w-3.5 h-3.5" />
                    </button>
                </div>
                <span className="text-xs text-gray-400">{activeStock} available</span>
            </div>

            {/* Add to Cart Button */}
            <button
                onClick={handleAdd}
                className={`w-full font-semibold text-sm py-4 rounded-xl transition-all flex items-center justify-center gap-2 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 ${justAdded
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[#1a7a4c] text-white hover:bg-[#15633e] hover:shadow-[#1a7a4c]/30'
                    }`}
            >
                {justAdded ? (
                    <>
                        <Check className="w-4 h-4" />
                        Added to Cart
                    </>
                ) : (
                    <>
                        <ShoppingCart className="w-4 h-4" />
                        Add to Cart — ₱{(activePrice * quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </>
                )}
            </button>
        </div>
    )
}
