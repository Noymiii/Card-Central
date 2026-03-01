export default function CatalogLoading() {
    return (
        <div className="flex flex-col min-h-screen bg-[#f8f9fa]">

            {/* Breadcrumb Header Skeleton */}
            <div className="w-full bg-white border-b border-gray-100 py-8">
                <div className="max-w-[1400px] mx-auto px-4 flex flex-col items-center">
                    <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse mb-3" />
                    <div className="h-3 w-32 bg-gray-100 rounded animate-pulse" />
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto px-4 py-8 w-full flex-1 flex flex-col md:flex-row gap-8">

                {/* Sidebar Skeleton */}
                <aside className="w-full md:w-56 flex-shrink-0">
                    <div className="sticky top-28 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                        {/* Collections */}
                        <div className="mb-6">
                            <div className="h-3 w-20 bg-gray-200 rounded animate-pulse mb-4" />
                            <div className="space-y-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-9 bg-gray-50 rounded-lg animate-pulse" />
                                ))}
                            </div>
                        </div>
                        {/* Condition */}
                        <div className="mb-6">
                            <div className="h-3 w-16 bg-gray-200 rounded animate-pulse mb-4" />
                            <div className="space-y-2">
                                {[1, 2].map(i => (
                                    <div key={i} className="h-9 bg-gray-50 rounded-lg animate-pulse" />
                                ))}
                            </div>
                        </div>
                        {/* Rarity */}
                        <div>
                            <div className="h-3 w-12 bg-gray-200 rounded animate-pulse mb-4" />
                            <div className="space-y-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-9 bg-gray-50 rounded-lg animate-pulse" />
                                ))}
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Product Grid Skeleton */}
                <main className="flex-1 min-h-[500px]">
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                        <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                        <div className="h-9 w-36 bg-gray-100 rounded-lg animate-pulse" />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                                {/* Image skeleton */}
                                <div className="aspect-[3/4] bg-gray-100 animate-pulse" />
                                {/* Content skeleton */}
                                <div className="p-4">
                                    <div className="h-3 w-16 bg-gray-100 rounded-full animate-pulse mb-3" />
                                    <div className="h-4 w-full bg-gray-200 rounded animate-pulse mb-2" />
                                    <div className="h-4 w-2/3 bg-gray-100 rounded animate-pulse mb-4" />
                                    <div className="flex justify-between items-center mt-3">
                                        <div className="h-5 w-16 bg-gray-200 rounded animate-pulse" />
                                        <div className="h-8 w-8 bg-gray-100 rounded-lg animate-pulse" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
}
