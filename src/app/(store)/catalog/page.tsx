import { getProducts } from "@/lib/data/products";
import ProductCard from "@/components/ProductCard";
import SortDropdown from "./SortDropdown";
import Link from "next/link";
import { ChevronRight, SlidersHorizontal, Sparkles } from "lucide-react";

export const revalidate = 0;

export default async function CatalogPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const p = await searchParams;

    const category = typeof p.category === 'string' ? p.category : undefined;
    const condition = typeof p.condition === 'string' ? p.condition : undefined;
    const rarity = typeof p.rarity === 'string' ? p.rarity : undefined;
    const search = typeof p.q === 'string' ? p.q : undefined;
    const sort = typeof p.sort === 'string' ? p.sort : undefined;
    const currentPage = typeof p.page === 'string' ? parseInt(p.page, 10) : 1;
    const limit = 24;

    const { products, count } = await getProducts({ category, condition, rarity, search, sort, page: currentPage, limit });
    const totalPages = Math.ceil(count / limit);

    const categoryLabels: Record<string, string> = {
        pokemon: 'Pokémon',
        onepiece: 'One Piece',
        nba: 'NBA Cards',
    };

    const hasActiveFilters = category || condition || rarity || search;

    const collections = [
        { href: '/catalog?category=pokemon', label: 'Pokémon', key: 'pokemon', emoji: '⚡' },
        { href: '/catalog?category=onepiece', label: 'One Piece', key: 'onepiece', emoji: '🏴‍☠️' },
        { href: '/catalog?category=nba', label: 'NBA Cards', key: 'nba', emoji: '🏀' },
    ];

    const conditions = [
        { label: 'Near Mint', value: 'NM', desc: 'Like new' },
        { label: 'Lightly Played', value: 'LP', desc: 'Minor wear' },
        { label: 'Moderately Played', value: 'MP', desc: 'Visible wear' },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-[#0a0a0e]">

            {/* Page Header */}
            <div className="w-full bg-gradient-to-b from-[#13131a] to-[#0a0a0e] border-b border-white/[0.04] py-10">
                <div className="max-w-[1400px] mx-auto px-4 flex flex-col items-center text-center">
                    <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em]">Browse Collection</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">
                        {search
                            ? <>Results for &ldquo;<span className="text-emerald-400">{search}</span>&rdquo;</>
                            : category
                                ? (categoryLabels[category] || category)
                                : 'All Products'}
                    </h1>
                    <div className="flex items-center text-xs text-white/30 font-medium">
                        <Link href="/" className="hover:text-emerald-400 transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 mx-2 text-white/15" />
                        <Link href="/catalog" className="hover:text-emerald-400 transition-colors">Catalog</Link>
                        {category && (
                            <>
                                <ChevronRight className="w-3 h-3 mx-2 text-white/15" />
                                <span className="text-white/50 font-semibold">{categoryLabels[category] || category}</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto px-4 py-8 w-full flex-1 flex flex-col md:flex-row gap-8">
                {/* Sidebar Filters */}
                <aside className="w-full md:w-60 flex-shrink-0">
                    <div className="sticky top-28 space-y-6">

                        {/* Collections */}
                        <div className="bg-[#141419] rounded-2xl border border-white/[0.06] p-5">
                            <div className="flex items-center gap-2 mb-4">
                                <SlidersHorizontal className="w-3.5 h-3.5 text-white/30" />
                                <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.15em]">Collections</h3>
                            </div>
                            <ul className="space-y-1">
                                {collections.map(c => (
                                    <li key={c.key}>
                                        <Link
                                            href={c.href}
                                            className={`text-sm flex items-center gap-2.5 py-2.5 px-3 rounded-xl transition-all ${category === c.key
                                                ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20'
                                                : 'text-white/50 hover:bg-white/[0.03] hover:text-white/80 border border-transparent'
                                                }`}
                                        >
                                            <span className="text-base">{c.emoji}</span>
                                            {c.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Condition */}
                        <div className="bg-[#141419] rounded-2xl border border-white/[0.06] p-5">
                            <h3 className="text-[10px] font-bold text-white/50 mb-4 uppercase tracking-[0.15em]">Condition</h3>
                            <ul className="space-y-1">
                                {conditions.map(c => (
                                    <li key={c.value}>
                                        <Link
                                            href={buildFilterUrl('condition', c.value, { category, rarity })}
                                            className={`text-sm flex flex-col py-2.5 px-3 rounded-xl transition-all ${condition === c.value
                                                ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20'
                                                : 'text-white/50 hover:bg-white/[0.03] hover:text-white/80 border border-transparent'
                                                }`}
                                        >
                                            <span>{c.label}</span>
                                            <span className={`text-[10px] ${condition === c.value ? 'text-emerald-400/60' : 'text-white/20'}`}>{c.desc}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Clear Filters */}
                        {hasActiveFilters && (
                            <Link
                                href="/catalog"
                                className="flex items-center justify-center gap-2 text-xs font-semibold text-white/40 hover:text-red-400 py-3 px-4 rounded-xl border border-white/[0.06] hover:border-red-500/20 hover:bg-red-500/5 transition-all"
                            >
                                ✕ Clear All Filters
                            </Link>
                        )}
                    </div>
                </aside>

                {/* Product Grid */}
                <main className="flex-1 min-h-[500px]">
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/[0.06]">
                        <p className="text-white/40 text-sm">
                            Showing <span className="font-semibold text-white/70">{products.length}</span> of <span className="font-semibold text-white/70">{count}</span> products
                        </p>
                        <SortDropdown current={sort} params={p as Record<string, string | undefined>} />
                    </div>

                    {products.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-16 text-center bg-[#141419] border border-white/[0.06] rounded-2xl">
                            <span className="text-4xl mb-4">🔍</span>
                            <h3 className="text-lg font-bold text-white mb-2">No products found</h3>
                            <p className="text-white/40 text-sm max-w-md mb-6">
                                {search
                                    ? `We couldn't find anything matching "${search}". Try a different search term.`
                                    : 'Try removing filters or check back later for new inventory.'}
                            </p>
                            <Link
                                href="/catalog"
                                className="bg-emerald-600 text-white hover:bg-emerald-500 font-semibold text-xs py-3 px-6 rounded-xl transition-all border border-emerald-500/30"
                            >
                                View All Products
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
                                {products.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <div className="mt-12 mb-8 flex items-center justify-center gap-2">
                                    {currentPage > 1 ? (
                                        <Link
                                            href={buildFilterUrl('page', (currentPage - 1).toString(), p as Record<string, string | undefined>)}
                                            className="px-5 py-2.5 text-sm font-semibold border border-white/[0.08] text-white/60 rounded-xl hover:bg-white/[0.04] hover:text-white hover:border-white/[0.12] transition-all"
                                        >
                                            Previous
                                        </Link>
                                    ) : (
                                        <div className="px-5 py-2.5 text-sm font-semibold border border-transparent text-white/15 rounded-xl cursor-not-allowed">
                                            Previous
                                        </div>
                                    )}
                                    <span className="text-sm font-medium text-white/30 mx-4">
                                        Page <span className="text-white/60">{currentPage}</span> of <span className="text-white/60">{totalPages}</span>
                                    </span>
                                    {currentPage < totalPages ? (
                                        <Link
                                            href={buildFilterUrl('page', (currentPage + 1).toString(), p as Record<string, string | undefined>)}
                                            className="px-5 py-2.5 text-sm font-semibold border border-white/[0.08] text-white/60 rounded-xl hover:bg-white/[0.04] hover:text-white hover:border-white/[0.12] transition-all"
                                        >
                                            Next
                                        </Link>
                                    ) : (
                                        <div className="px-5 py-2.5 text-sm font-semibold border border-transparent text-white/15 rounded-xl cursor-not-allowed">
                                            Next
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

function buildFilterUrl(key: string, value: string, current: Record<string, string | undefined>) {
    const params = new URLSearchParams();

    // Maintain active filters when changing pages, but reset page if changing filters
    if (current.category && key !== 'category') params.set('category', current.category);
    if (current.condition && key !== 'condition') params.set('condition', current.condition);
    if (current.rarity && key !== 'rarity') params.set('rarity', current.rarity);
    if (current.q && key !== 'q') params.set('q', current.q);

    // Only persist the page param if we are explicitly modifying it
    // That means any other filter change organically drops the "page" param to start at page 1.
    if (key === 'page' && value) {
        params.set('page', value);
    }

    // Set the specific new filter if applicable (and not page, since page is handled above)
    if (key !== 'page' && value) {
        params.set(key, value);
    }

    return `/catalog?${params.toString()}`;
}
