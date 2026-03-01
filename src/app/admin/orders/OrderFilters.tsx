'use client'

import { Search, Filter } from "lucide-react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"

interface OrderFiltersProps {
    currentStatus: string
    currentQuery: string
}

export default function OrderFilters({ currentStatus, currentQuery }: OrderFiltersProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const pathname = usePathname()

    const updateFilters = (name: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value) {
            params.set(name, value)
        } else {
            params.delete(name)
        }
        params.set('page', '1') // Reset to page 1 on filter change
        router.push(`${pathname}?${params.toString()}`)
    }

    return (
        <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                    defaultValue={currentQuery}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            updateFilters('q', (e.target as HTMLInputElement).value)
                        }
                    }}
                    placeholder="Search by Order ID (Press Enter)..."
                    className="w-full bg-[#111] border border-[#1c1c1c] rounded-md py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-[#143a24] transition-colors"
                />
            </div>

            <div className="flex items-center gap-2 bg-[#111] border border-[#1c1c1c] rounded-md px-3 py-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <select
                    defaultValue={currentStatus}
                    onChange={(e) => updateFilters('status', e.target.value)}
                    className="bg-transparent text-sm focus:outline-none cursor-pointer"
                >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>
        </div>
    )
}
