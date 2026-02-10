
export default function Loading() {
    return (
        <div className="min-h-screen container-custom py-8">
            <nav className="mb-6 text-sm flex gap-2">
                <div className="w-12 h-4 bg-white/10 rounded animate-pulse"></div>
                <div className="w-4 h-4 bg-white/10 rounded animate-pulse"></div>
                <div className="w-20 h-4 bg-white/10 rounded animate-pulse"></div>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content Skeleton */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Video Player Skeleton */}
                    <div className="aspect-video bg-white/5 rounded-xl animate-pulse"></div>

                    {/* Title & Stats Skeleton */}
                    <div>
                        <div className="flex gap-3 mb-3">
                            <div className="w-32 h-6 bg-white/10 rounded-full animate-pulse"></div>
                            <div className="w-24 h-6 bg-white/10 rounded-full animate-pulse"></div>
                        </div>
                        <div className="h-8 bg-white/10 rounded w-3/4 mb-4 animate-pulse"></div>
                        <div className="flex gap-6">
                            <div className="w-32 h-6 bg-white/10 rounded animate-pulse"></div>
                            <div className="w-20 h-6 bg-white/10 rounded animate-pulse"></div>
                            <div className="w-20 h-6 bg-white/10 rounded animate-pulse"></div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Skeleton */}
                <div className="space-y-6">
                    <div className="h-24 bg-white/5 rounded-xl animate-pulse"></div>
                    <div className="h-64 bg-white/5 rounded-xl animate-pulse"></div>
                </div>
            </div>
        </div>
    );
}
