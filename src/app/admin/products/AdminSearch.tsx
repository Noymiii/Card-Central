'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

interface AdminSearchProps {
    placeholder?: string
}

export default function AdminSearch({ placeholder = 'Search products...' }: AdminSearchProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Initialize state from URL param
    const [query, setQuery] = useState(searchParams.get('query') || '')
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

    // Sync state if URL changes externally
    useEffect(() => {
        const urlQuery = searchParams.get('query') || ''
        if (query !== urlQuery) {
            setQuery(urlQuery)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams])

    const updateUrl = (value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set('page', '1') // Reset pagination on new search
        if (value) {
            params.set('query', value)
        } else {
            params.delete('query')
        }
        router.replace(`?${params.toString()}`)
    }

    const handleChange = (value: string) => {
        setQuery(value)
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current)
        }
        debounceTimerRef.current = setTimeout(() => {
            updateUrl(value)
        }, 300)
    }

    const handleClear = () => {
        setQuery('')
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current)
        }
        updateUrl('')
    }

    return (
        <div className="relative w-full max-w-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Search className="w-4 h-4 text-gray-500" />
            </div>
            <input
                type="text"
                value={query}
                onChange={(e) => handleChange(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-[#0a0a0a] border border-[#1c1c1c] text-white pl-10 pr-9 py-2.5 text-sm rounded-lg focus:outline-none focus:border-emerald-800 focus:ring-1 focus:ring-emerald-900 transition-all placeholder-gray-600"
            />
            {query && (
                <button
                    onClick={handleClear}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-300 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            )}
        </div>
    )
}
