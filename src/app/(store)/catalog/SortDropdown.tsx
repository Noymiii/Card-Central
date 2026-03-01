'use client'

import { useRouter } from 'next/navigation'

export default function SortDropdown({
    current,
    params,
}: {
    current?: string;
    params: Record<string, string | undefined>;
}) {
    const router = useRouter()

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value
        const url = new URLSearchParams()

        // Preserve existing filters
        if (params.category) url.set('category', params.category)
        if (params.condition) url.set('condition', params.condition)
        if (params.rarity) url.set('rarity', params.rarity)
        if (params.q) url.set('q', params.q)

        // Set sort (omit if default)
        if (value) url.set('sort', value)

        // Reset to page 1 on sort change
        router.push(`/catalog?${url.toString()}`)
    }

    return (
        <select
            defaultValue={current || ''}
            onChange={handleChange}
            className="text-sm border border-white/[0.08] text-white/60 bg-[#141419] focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/40 rounded-xl px-3 py-2 cursor-pointer"
        >
            <option value="">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
        </select>
    )
}
