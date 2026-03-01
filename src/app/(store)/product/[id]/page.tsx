import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ChevronRight, ShieldCheck, Zap, ArrowLeft } from 'lucide-react'
import { getProductById, getRelatedProducts } from '@/lib/data/products'
import AddToCartButton from '@/components/AddToCartButton'
import ConditionPicker from '@/components/ConditionPicker'
import ProductCard from '@/components/ProductCard'

export const revalidate = 60

export default async function ProductDetailPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const product = await getProductById(id)

    if (!product) {
        notFound()
    }

    const relatedProducts = await getRelatedProducts(product, 4)
    const hasVariants = product.product_variants.length > 0
    const isOutOfStock = hasVariants
        ? product.product_variants.every(v => v.stock <= 0)
        : product.stock <= 0

    return (
        <div className="flex flex-col min-h-screen bg-[#f8f9fa]">

            {/* Breadcrumb */}
            <div className="w-full bg-white border-b border-gray-100 py-4">
                <div className="max-w-[1400px] mx-auto px-4 flex items-center text-xs text-gray-400 font-medium">
                    <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                    <ChevronRight className="w-3 h-3 mx-2" />
                    <Link href="/catalog" className="hover:text-[#1a7a4c] transition-colors">Catalog</Link>
                    {product.category && (
                        <>
                            <ChevronRight className="w-3 h-3 mx-2" />
                            <Link href={`/catalog?category=${product.category}`} className="hover:text-[#1a7a4c] transition-colors capitalize">
                                {product.category}
                            </Link>
                        </>
                    )}
                    <ChevronRight className="w-3 h-3 mx-2" />
                    <span className="text-[#1a1a2e] font-semibold truncate max-w-[200px]">{product.name}</span>
                </div>
            </div>

            {/* Main Product Section */}
            <section className="max-w-[1400px] mx-auto px-4 py-8 md:py-12 w-full">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

                    {/* Image Column */}
                    <div className="w-full lg:w-1/2">
                        <div className="sticky top-28">
                            <div className={`relative bg-white rounded-2xl border border-gray-100 overflow-hidden aspect-square flex items-center justify-center shadow-sm ${isOutOfStock ? 'opacity-60' : ''}`}>
                                {product.image_url ? (
                                    <Image
                                        src={product.image_url}
                                        alt={product.name}
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        className="object-contain p-8"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center opacity-20">
                                        <span className="text-[#1a1a2e] font-bold text-2xl">No Image</span>
                                    </div>
                                )}

                                {/* Out of Stock Overlay */}
                                {isOutOfStock && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-10">
                                        <span className="bg-gray-800 text-white font-semibold px-6 py-3 text-sm rounded-full shadow-md">
                                            Sold Out
                                        </span>
                                    </div>
                                )}

                                {/* Category Badge */}
                                {product.category && (
                                    <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-[10px] font-semibold text-gray-600 px-3 py-1.5 rounded-full shadow-sm capitalize">
                                        {product.category}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Details Column */}
                    <div className="w-full lg:w-1/2 flex flex-col">

                        {/* Back Link (mobile) */}
                        <Link href="/catalog" className="lg:hidden flex items-center gap-1.5 text-sm text-gray-400 hover:text-[#1a7a4c] mb-4 transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Catalog
                        </Link>

                        {/* Tags Row */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            {product.condition && (
                                <span className="bg-[#e8f5ee] text-[#1a7a4c] text-[11px] font-semibold px-3 py-1 rounded-full">
                                    {product.condition}
                                </span>
                            )}
                            {product.rarity && (
                                <span className="bg-amber-50 text-amber-700 text-[11px] font-semibold px-3 py-1 rounded-full">
                                    {product.rarity}
                                </span>
                            )}
                            {product.language && (
                                <span className="bg-blue-50 text-blue-700 text-[11px] font-semibold px-3 py-1 rounded-full">
                                    {product.language}
                                </span>
                            )}
                            {isOutOfStock && (
                                <span className="bg-red-50 text-red-600 text-[11px] font-semibold px-3 py-1 rounded-full">
                                    Out of Stock
                                </span>
                            )}
                        </div>

                        {/* Product Name */}
                        <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a2e] leading-tight mb-4">
                            {product.name}
                        </h1>

                        {/* Price — only show static price for non-variant products */}
                        {!hasVariants && (
                            <div className="mb-6">
                                <span className={`text-3xl font-bold ${isOutOfStock ? 'text-gray-300 line-through' : 'text-[#1a1a2e]'}`}>
                                    ₱{product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                                {!isOutOfStock && product.stock <= 5 && product.stock > 0 && (
                                    <span className="ml-3 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                                        Only {product.stock} left
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Description */}
                        {product.description && (
                            <div className="mb-8">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">
                                    {product.description}
                                </p>
                            </div>
                        )}

                        {/* Product Details Table */}
                        <div className="mb-8 bg-white rounded-xl border border-gray-100 overflow-hidden">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-5 pt-4 pb-2">Details</h3>
                            <table className="w-full text-sm">
                                <tbody className="divide-y divide-gray-50">
                                    {product.category && (
                                        <tr>
                                            <td className="px-5 py-3 text-gray-400 font-medium w-1/3">Category</td>
                                            <td className="px-5 py-3 text-[#1a1a2e] font-semibold capitalize">{product.category}</td>
                                        </tr>
                                    )}
                                    {!hasVariants && product.condition && (
                                        <tr>
                                            <td className="px-5 py-3 text-gray-400 font-medium">Condition</td>
                                            <td className="px-5 py-3 text-[#1a1a2e] font-semibold">{product.condition}</td>
                                        </tr>
                                    )}
                                    {product.rarity && (
                                        <tr>
                                            <td className="px-5 py-3 text-gray-400 font-medium">Rarity</td>
                                            <td className="px-5 py-3 text-[#1a1a2e] font-semibold">{product.rarity}</td>
                                        </tr>
                                    )}
                                    {product.language && (
                                        <tr>
                                            <td className="px-5 py-3 text-gray-400 font-medium">Language</td>
                                            <td className="px-5 py-3 text-[#1a1a2e] font-semibold">{product.language}</td>
                                        </tr>
                                    )}
                                    {!hasVariants && (
                                        <tr>
                                            <td className="px-5 py-3 text-gray-400 font-medium">Stock</td>
                                            <td className="px-5 py-3 text-[#1a1a2e] font-semibold">
                                                {isOutOfStock ? (
                                                    <span className="text-red-500">Out of Stock</span>
                                                ) : (
                                                    <span>{product.stock} available</span>
                                                )}
                                            </td>
                                        </tr>
                                    )}
                                    {hasVariants && (
                                        <tr>
                                            <td className="px-5 py-3 text-gray-400 font-medium">Conditions</td>
                                            <td className="px-5 py-3 text-[#1a1a2e] font-semibold">
                                                {product.product_variants.length} available
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Condition Picker (handles price, stock, and add-to-cart for variants) */}
                        {/* For non-variant products, ConditionPicker renders AddToCartButton directly */}
                        <ConditionPicker product={product} />

                        {/* Trust Badges */}
                        <div className="mt-6 flex flex-col gap-3 text-xs text-gray-400">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-[#1a7a4c]" />
                                <span>15-minute checkout lock protects your purchase</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Zap className="w-4 h-4 text-[#1a7a4c]" />
                                <span>Instant processing via GCash, Maya, and Credit Card</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <section className="bg-white border-t border-gray-100 py-12">
                    <div className="max-w-[1400px] mx-auto px-4">
                        <h2 className="text-xl font-bold text-[#1a1a2e] mb-8">You May Also Like</h2>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                            {relatedProducts.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    )
}
