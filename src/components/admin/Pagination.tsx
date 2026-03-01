'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
    totalCount: number
    pageSize: number
    currentPage: number
}

export default function Pagination({ totalCount, pageSize, currentPage }: PaginationProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const totalPages = Math.ceil(totalCount / pageSize)

    if (totalPages <= 1) return null

    const createPageURL = (pageNumber: number | string) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set('page', pageNumber.toString())
        return `?${params.toString()}`
    }

    const handlePageChange = (page: number) => {
        router.push(createPageURL(page))
    }

    return (
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#1c1c1c] bg-[#111]">
            <div className="text-xs text-gray-500">
                Showing <span className="font-bold text-gray-300">{(currentPage - 1) * pageSize + 1}</span> to{' '}
                <span className="font-bold text-gray-300">
                    {Math.min(currentPage * pageSize, totalCount)}
                </span>{' '}
                of <span className="font-bold text-gray-300">{totalCount}</span> results
            </div>

            <div className="flex items-center gap-2">
                <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="p-1.5 rounded border border-[#1c1c1c] hover:bg-[#1a1a1a] disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-400"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        // Simple pagination logic: show first 5 pages for now
                        // In a more complex setup, we'd handle ellipses (...)
                        const pageNum = i + 1
                        return (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`w-8 h-8 rounded text-xs font-bold transition-colors ${currentPage === pageNum
                                        ? 'bg-[#143a24] text-emerald-400 border border-[#143a24]'
                                        : 'border border-[#1c1c1c] text-gray-500 hover:bg-[#1a1a1a]'
                                    }`}
                            >
                                {pageNum}
                            </button>
                        )
                    })}
                </div>

                <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="p-1.5 rounded border border-[#1c1c1c] hover:bg-[#1a1a1a] disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-400"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}
