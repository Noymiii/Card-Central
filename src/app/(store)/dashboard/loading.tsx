export default function DashboardLoading() {
    return (
        <div className="flex flex-col min-h-screen bg-[#f8f9fa]">
            {/* Header Skeleton */}
            <div className="w-full bg-white border-b border-gray-100 py-8">
                <div className="max-w-[1200px] mx-auto px-4">
                    <div className="h-8 w-52 bg-gray-200 rounded-lg animate-pulse mb-2" />
                    <div className="h-4 w-40 bg-gray-100 rounded animate-pulse mb-3" />
                    <div className="h-3 w-28 bg-gray-100 rounded animate-pulse" />
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto px-4 py-8 w-full flex-1">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
                    <div className="h-6 w-32 bg-gray-200 rounded-lg animate-pulse" />
                </div>

                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
                            {/* Order Header */}
                            <div className="bg-[#fafafa] p-6 border-b border-gray-100">
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                                    {[1, 2, 3, 4].map(j => (
                                        <div key={j}>
                                            <div className="h-2 w-16 bg-gray-200 rounded animate-pulse mb-2" />
                                            <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {/* Order Items */}
                            <div className="p-6 space-y-4">
                                {[1, 2].map(j => (
                                    <div key={j} className="flex items-center gap-4 py-2">
                                        <div className="w-20 h-28 bg-gray-100 rounded-lg animate-pulse flex-shrink-0" />
                                        <div className="flex-1">
                                            <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse mb-2" />
                                            <div className="h-3 w-16 bg-gray-100 rounded-full animate-pulse mb-3" />
                                            <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
