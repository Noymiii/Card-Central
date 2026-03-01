export default function ProductDetailLoading() {
    return (
        <div className="flex flex-col min-h-screen bg-[#f8f9fa]">
            {/* Breadcrumb */}
            <div className="w-full bg-white border-b border-gray-100 py-4">
                <div className="max-w-[1200px] mx-auto px-4">
                    <div className="h-3 w-40 bg-gray-100 rounded animate-pulse" />
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto px-4 py-8 w-full">
                <div className="flex flex-col md:flex-row gap-10">
                    {/* Image Skeleton */}
                    <div className="flex-1 max-w-lg">
                        <div className="aspect-[3/4] bg-gray-100 rounded-2xl animate-pulse" />
                    </div>

                    {/* Details Skeleton */}
                    <div className="flex-1">
                        <div className="h-3 w-20 bg-gray-100 rounded-full animate-pulse mb-4" />
                        <div className="h-8 w-3/4 bg-gray-200 rounded-lg animate-pulse mb-2" />
                        <div className="h-8 w-1/2 bg-gray-100 rounded-lg animate-pulse mb-6" />
                        <div className="h-10 w-28 bg-gray-200 rounded-lg animate-pulse mb-8" />

                        {/* Description lines */}
                        <div className="space-y-3 mb-8">
                            <div className="h-3 w-full bg-gray-100 rounded animate-pulse" />
                            <div className="h-3 w-5/6 bg-gray-100 rounded animate-pulse" />
                            <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
                        </div>

                        {/* Details table */}
                        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="flex justify-between py-3 border-b border-gray-50 last:border-0">
                                    <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
                                    <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
                                </div>
                            ))}
                        </div>

                        {/* Add to cart */}
                        <div className="h-14 w-full bg-gray-200 rounded-xl animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    );
}
