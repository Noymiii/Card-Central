'use client'

import { useState, Fragment } from 'react'
import Image from 'next/image'
import { Package, ChevronDown, ChevronRight, Trash2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import AdminSearch from './AdminSearch'
import EditProductModal from './EditProductModal'
import VariantManager from './VariantManager'
import { useSearchParams } from 'next/navigation'
import Pagination from '@/components/admin/Pagination'
import { deleteProduct, updateProduct } from './actions'
import InlineEditCell from './InlineEditCell'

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

interface AdminProductTableProps {
    products: Product[]
    totalCount: number
    pageSize: number
    currentPage: number
}

const categoryColors: Record<string, string> = {
    pokemon: 'bg-amber-900/20 text-amber-400 border-amber-900/40',
    onepiece: 'bg-red-900/20 text-red-400 border-red-900/40',
    nba: 'bg-blue-900/20 text-blue-400 border-blue-900/40',
}

const categoryLabels: Record<string, string> = {
    pokemon: 'Pokémon',
    onepiece: 'One Piece',
    nba: 'NBA',
}

export default function AdminProductTable({
    products,
    totalCount,
    pageSize,
    currentPage
}: AdminProductTableProps) {
    const searchParams = useSearchParams()
    const query = searchParams.get('query') || ''
    const [expandedId, setExpandedId] = useState<string | null>(null)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const toggleExpand = (productId: string) => {
        setExpandedId(expandedId === productId ? null : productId)
    }

    const handleDelete = async (product: Product) => {
        setDeletingId(product.id)

        const promise = deleteProduct(product.id)

        toast.promise(promise, {
            loading: `Deleting ${product.name}...`,
            success: `${product.name} has been deleted.`,
            error: 'Failed to delete product.'
        })

        try {
            await promise
        } finally {
            setDeletingId(null)
        }
    }

    const handleQuickEdit = async (product: Product, field: 'price' | 'stock', newValue: number) => {
        try {
            await updateProduct(product.id, {
                name: product.name,
                description: product.description || undefined,
                price: field === 'price' ? newValue : product.price,
                stock: field === 'stock' ? newValue : product.stock,
                category: product.category || undefined,
                rarity: product.rarity || undefined,
                condition: product.condition || undefined,
                language: product.language || undefined,
                image_url: product.image_url || undefined,
            })
        } catch (error) {
            console.error(`Failed to quick edit ${field}:`, error)
            throw error
        }
    }

    return (
        <>
            {/* Search Bar */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1c1c1c]">
                <AdminSearch
                    placeholder="Search by name, category, or rarity..."
                />
                <p className="text-xs text-gray-500 ml-4 whitespace-nowrap">
                    {query ? `Showing ${products.length} of ${totalCount} matches` : `Showing ${products.length} of ${totalCount}`}
                </p>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-[#161616] text-[#666] text-[10px] uppercase tracking-[0.12em] font-bold border-b border-[#1c1c1c]">
                        <tr>
                            <th className="pl-5 pr-3 py-3.5 w-10"></th>
                            <th className="px-3 py-3.5">Product</th>
                            <th className="px-3 py-3.5">Category</th>
                            <th className="px-3 py-3.5">Rarity</th>
                            <th className="px-3 py-3.5 text-right">Price</th>
                            <th className="px-3 py-3.5 text-center">Stock</th>
                            <th className="px-3 py-3.5 text-center">Variants</th>
                            <th className="px-3 py-3.5 text-right pr-5">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1c1c1c]">
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="px-6 py-16 text-center">
                                    <div className="flex flex-col items-center gap-2">
                                        <Package className="w-8 h-8 text-gray-700" />
                                        <p className="text-gray-500 text-sm">
                                            {query
                                                ? `No products matching "${query}"`
                                                : 'No products found in the database.'}
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            products.map((product) => {
                                const hasVariants = product.product_variants.length > 0
                                const isExpanded = expandedId === product.id
                                const cat = product.category?.toLowerCase() || ''
                                const colorClass = categoryColors[cat] || 'bg-[#1c1c1c] text-gray-400 border-[#2a2a2a]'
                                const catLabel = categoryLabels[cat] || product.category || 'N/A'

                                const totalStock = hasVariants
                                    ? product.product_variants.reduce((sum, v) => sum + v.stock, 0)
                                    : product.stock

                                const displayPrice = hasVariants
                                    ? Math.min(...product.product_variants.map(v => v.price))
                                    : product.price

                                return (
                                    <Fragment key={product.id}>
                                        <tr
                                            className={`group transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:bg-[#141414] ${isExpanded ? 'bg-[#141414]' : 'hover:bg-[#131316]'}`}
                                            onClick={() => toggleExpand(product.id)}
                                            tabIndex={0}
                                            aria-expanded={isExpanded}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault()
                                                    toggleExpand(product.id)
                                                }
                                            }}
                                        >
                                            {/* Expand Indicator */}
                                            <td className="pl-5 pr-3 py-2.5 w-10 align-middle">
                                                {hasVariants ? (
                                                    isExpanded
                                                        ? <ChevronDown className="w-3.5 h-3.5 text-emerald-400" />
                                                        : <ChevronRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-gray-400 transition-colors" />
                                                ) : (
                                                    <span className="w-3.5 h-3.5 block" />
                                                )}
                                            </td>

                                            {/* Product */}
                                            <td className="px-3 py-2.5 align-middle">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative w-8 h-11 bg-[#0a0a0a] rounded overflow-hidden border border-[#1c1c1c] flex-shrink-0">
                                                        {product.image_url ? (
                                                            <Image src={product.image_url} alt={product.name} fill className="object-cover" />
                                                        ) : (
                                                            <div className="flex items-center justify-center h-full">
                                                                <Package className="w-4 h-4 text-gray-700" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-white truncate max-w-[220px]" title={product.name}>{product.name}</p>
                                                        <p className="text-[10px] text-gray-600 mt-0.5 font-mono">{product.id.split('-')[0].toUpperCase()}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Category */}
                                            <td className="px-3 py-2.5 align-middle">
                                                <span className={`inline-block text-[10px] font-bold px-2.5 py-1 rounded-md border uppercase tracking-wider ${colorClass}`}>
                                                    {catLabel}
                                                </span>
                                            </td>

                                            {/* Rarity */}
                                            <td className="px-3 py-2.5 align-middle">
                                                <p className="text-xs text-gray-300 font-medium">{product.rarity || 'Common'}</p>
                                                <p className="text-[10px] text-gray-600 mt-0.5">{product.condition || 'NM'}</p>
                                            </td>

                                            {/* Price */}
                                            <td className="px-3 py-2.5 text-right align-middle">
                                                {hasVariants ? (
                                                    <div>
                                                        <span className="text-[10px] text-gray-600 uppercase tracking-wider block">From</span>
                                                        <span className="text-emerald-400 font-bold text-sm">
                                                            ₱{displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <InlineEditCell
                                                        type="price"
                                                        value={displayPrice}
                                                        onSave={(newVal) => handleQuickEdit(product, 'price', newVal)}
                                                        align="right"
                                                    />
                                                )}
                                            </td>

                                            {/* Stock */}
                                            <td className="px-3 py-2.5 text-center align-middle">
                                                {hasVariants ? (
                                                    <span className={`inline-flex items-center justify-center min-w-[32px] px-2 py-0.5 rounded text-xs font-bold ${totalStock > 10
                                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                        : totalStock > 0
                                                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                                            : 'bg-red-600/90 text-white shadow-[0_0_10px_rgba(220,38,38,0.3)]'
                                                        }`}>
                                                        {totalStock}
                                                    </span>
                                                ) : (
                                                    <InlineEditCell
                                                        type="stock"
                                                        value={totalStock}
                                                        onSave={(newVal) => handleQuickEdit(product, 'stock', newVal)}
                                                        align="center"
                                                    />
                                                )}
                                            </td>

                                            {/* Variants */}
                                            <td className="px-3 py-2.5 text-center align-middle">
                                                {hasVariants ? (
                                                    <span className="bg-purple-900/15 text-purple-400 text-[10px] font-bold px-2.5 py-1 rounded-md border border-purple-900/25">
                                                        {product.product_variants.length} cond.
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] text-gray-600 font-medium">Base only</span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-3 py-2.5 pr-5 text-right align-middle" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <EditProductModal product={product} />
                                                    <button
                                                        onClick={() => handleDelete(product)}
                                                        disabled={deletingId === product.id}
                                                        className="text-[10px] text-gray-600 hover:text-red-400 font-bold uppercase tracking-wider transition-colors flex items-center justify-center min-w-[32px] gap-1 px-2 py-1.5 rounded hover:bg-red-900/10 disabled:opacity-50"
                                                        title="Delete product"
                                                    >
                                                        {deletingId === product.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {/* Expanded Variant Panel */}
                                        {isExpanded && (
                                            <tr className="bg-[#0e0e10]">
                                                <td colSpan={8} className="p-0 border-t border-[#1c1c1c]">
                                                    <div onClick={(e) => e.stopPropagation()}>
                                                        <VariantManager
                                                            productId={product.id}
                                                            productName={product.name}
                                                            variants={product.product_variants}
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                )
                            })
                        )}
                    </tbody>
                </table>
                <Pagination
                    totalCount={totalCount}
                    pageSize={pageSize}
                    currentPage={currentPage}
                />
            </div>
        </>
    )
}
