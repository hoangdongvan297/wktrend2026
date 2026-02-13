export default function LoadingSkeleton() {
    return (
        <div className="video-card">
            {/* Thumbnail Skeleton */}
            <div className="video-thumbnail mb-4">
                <div className="w-full h-full skeleton rounded-2xl" />
            </div>

            {/* Content Skeleton */}
            <div className="space-y-3">
                {/* Title */}
                <div className="h-5 skeleton rounded w-full" />
                <div className="h-5 skeleton rounded w-3/4" />

                {/* Channel */}
                <div className="h-4 skeleton rounded w-1/2" />

                {/* Stats */}
                <div className="flex gap-4">
                    <div className="h-4 skeleton rounded w-20" />
                    <div className="h-4 skeleton rounded w-20" />
                    <div className="h-4 skeleton rounded w-20" />
                </div>
            </div>
        </div>
    );
}
