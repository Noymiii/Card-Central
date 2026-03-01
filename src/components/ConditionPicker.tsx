'use client'

import { useState } from 'react'
import AddToCartButton from '@/components/AddToCartButton'

interface Variant {
    id: string
    product_id: string
    condition: string
    price: number
    stock: number
    created_at: string
    updated_at: string
}

interface Product {
    id: string
    name: string
    description: string | null
    price: number
    stock: number
    category: string | null
    condition: string | null
    rarity: string | null
    language: string | null
    image_url: string | null
    created_at: string
    updated_at: string
    product_variants: Variant[]
}

export default function ConditionPicker({ product }: { product: Product }) {
    const variants = product.product_variants
    const hasVariants = variants.length > 0

    // Default to first in-stock variant, or first variant, or null
    const defaultVariant = hasVariants
        ? variants.find(v => v.stock > 0) || variants[0]
        : null

    const [selectedVariant, setSelectedVariant] = useState<Variant | null>(defaultVariant)

    // Active price/stock based on selection
    const activePrice = selectedVariant ? selectedVariant.price : product.price
    const activeStock = selectedVariant ? selectedVariant.stock : product.stock
    const activeCondition = selectedVariant ? selectedVariant.condition : product.condition
    const isOutOfStock = activeStock <= 0

    if (!hasVariants) {
        // No variants — render the standard Add to Cart with base product data
        return <AddToCartButton product={product} />
    }

    return (
        <div className="flex flex-col gap-5">
            {/* Condition Selector */}
            <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                    Select Condition
                </h3>
                <div className="flex flex-wrap gap-2">
                    {variants.map((variant) => {
                        const isSelected = selectedVariant?.id === variant.id
                        const variantOOS = variant.stock <= 0

                        return (
                            <button
                                key={variant.id}
                                onClick={() => setSelectedVariant(variant)}
                                disabled={variantOOS}
                                className={`relative px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${isSelected
                                        ? 'bg-[#1a7a4c] text-white border-[#1a7a4c] shadow-md shadow-[#1a7a4c]/20'
                                        : variantOOS
                                            ? 'bg-gray-100 text-gray-300 border-gray-200 cursor-not-allowed line-through'
                                            : 'bg-white text-gray-700 border-gray-200 hover:border-[#1a7a4c] hover:text-[#1a7a4c]'
                                    }`}
                            >
                                <span>{variant.condition}</span>
                                {!variantOOS && (
                                    <span className={`block text-[10px] mt-0.5 font-normal ${isSelected ? 'text-white/70' : 'text-gray-400'
                                        }`}>
                                        ₱{variant.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </span>
                                )}
                                {variantOOS && (
                                    <span className="block text-[10px] mt-0.5 font-normal text-gray-300">
                                        Sold Out
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Updated Price Display */}
            <div>
                <span className={`text-3xl font-bold ${isOutOfStock ? 'text-gray-300 line-through' : 'text-[#1a1a2e]'}`}>
                    ₱{activePrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
                {!isOutOfStock && activeStock <= 5 && activeStock > 0 && (
                    <span className="ml-3 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                        Only {activeStock} left
                    </span>
                )}
            </div>

            {/* Add to Cart with variant data */}
            <AddToCartButton
                product={product}
                variant={selectedVariant ? {
                    id: selectedVariant.id,
                    condition: selectedVariant.condition,
                    price: selectedVariant.price,
                    stock: selectedVariant.stock,
                } : undefined}
            />
        </div>
    )
}
