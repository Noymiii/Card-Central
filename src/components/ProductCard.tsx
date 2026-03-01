'use client';

import Link from "next/link";
import Image from "next/image";
import { type Product } from "@/lib/data/products";
import { useCartStore } from "@/lib/stores/cart";
import { ShoppingCart, Eye } from "lucide-react";

const categoryLabels: Record<string, string> = {
    pokemon: 'Pokémon',
    onepiece: 'One Piece',
    nba: 'NBA',
};

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
    pokemon: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
    onepiece: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
    nba: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
};

export default function ProductCard({ product }: { product: Product }) {
    const isOutOfStock = product.stock <= 0;
    const addItem = useCartStore((state) => state.addItem);

    const cat = product.category?.toLowerCase() || '';
    const colors = categoryColors[cat] || { bg: 'bg-white/5', text: 'text-gray-400', border: 'border-white/10' };
    const label = categoryLabels[cat] || product.category || '';

    return (
        <div className={`group relative flex flex-col bg-[#141419] rounded-2xl overflow-hidden border border-white/[0.06] transition-all duration-300 hover:border-white/[0.12] hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:-translate-y-1 ${isOutOfStock ? 'opacity-70' : ''}`}>
            <Link href={`/product/${product.id}`} className="block flex-1 flex flex-col">
                {/* Image Container */}
                <div className="aspect-[3/4] bg-gradient-to-br from-[#1a1a22] to-[#0f0f14] w-full relative overflow-hidden">
                    {product.image_url ? (
                        <Image
                            src={product.image_url}
                            alt={product.name}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                            className="object-contain p-3 group-hover:scale-[1.06] transition-transform duration-500 ease-out"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-white/10 font-bold text-lg">No Image</span>
                        </div>
                    )}

                    {/* Subtle gradient overlay at bottom */}
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#141419] to-transparent pointer-events-none" />

                    {/* Out of Stock Overlay */}
                    {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[2px] z-10">
                            <span className="bg-white/10 backdrop-blur-md text-white font-bold px-5 py-2 text-xs rounded-full border border-white/10 uppercase tracking-wider">
                                Sold Out
                            </span>
                        </div>
                    )}

                    {/* Category Badge */}
                    {label && (
                        <span className={`absolute top-3 left-3 ${colors.bg} ${colors.text} border ${colors.border} backdrop-blur-sm text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider`}>
                            {label}
                        </span>
                    )}

                    {/* Quick View on Hover */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-[5] pointer-events-none">
                        <span className="bg-white/10 backdrop-blur-md text-white text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-2 border border-white/10">
                            <Eye className="w-3.5 h-3.5" />
                            Quick View
                        </span>
                    </div>
                </div>

                {/* Details */}
                <div className="py-4 px-4 flex flex-col flex-1">
                    {product.condition && (
                        <p className="text-emerald-400/80 text-[10px] font-bold mb-1.5 uppercase tracking-wider">
                            {product.condition} {product.rarity ? `· ${product.rarity}` : ''}
                        </p>
                    )}
                    <h4 className="text-white/90 font-semibold text-sm mb-3 line-clamp-2 leading-snug group-hover:text-white transition-colors">
                        {product.name}
                    </h4>

                    <div className="mt-auto flex items-end justify-between gap-2">
                        <div>
                            {isOutOfStock ? (
                                <span className="text-white/20 text-lg font-bold line-through">
                                    ₱{product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            ) : (
                                <>
                                    <span className="text-white font-bold text-lg">
                                        ₱{product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </span>
                                    {product.stock <= 5 && product.stock > 0 && (
                                        <span className="block text-[10px] text-amber-400/80 font-semibold mt-0.5">
                                            Only {product.stock} left
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </Link>

            {/* Add to Cart Button */}
            <div className="px-4 pb-4 pt-0">
                <button
                    disabled={isOutOfStock}
                    onClick={(e) => {
                        e.preventDefault();
                        addItem(product);
                    }}
                    className="w-full bg-emerald-600 text-white hover:bg-emerald-500 disabled:bg-white/[0.04] disabled:text-white/20 disabled:border-white/[0.04] disabled:cursor-not-allowed font-semibold text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-2 border border-emerald-500/30 hover:border-emerald-400/40 hover:shadow-[0_4px_12px_rgba(16,185,129,0.2)] active:scale-[0.98]"
                >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
}
