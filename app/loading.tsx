export default function Loading() {
    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 rounded-full border-4 border-white/10"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-neon-purple border-t-transparent animate-spin"></div>
                </div>
                <p className="text-white/60">Loading trending videos...</p>
            </div>
        </div>
    );
}
