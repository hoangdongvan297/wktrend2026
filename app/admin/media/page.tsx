
'use client';

import MediaLibrary from '@/components/admin/MediaLibrary';
import { Image as ImageIcon } from 'lucide-react';

export default function MediaPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-neon-blue/20 flex items-center justify-center">
                    <ImageIcon className="w-5 h-5 text-neon-blue" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Media Library</h1>
                    <p className="text-slate-400">Manage your uploaded images and assets</p>
                </div>
            </div>

            <div className="glass-dark p-6 rounded-2xl">
                <MediaLibrary />
            </div>
        </div>
    );
}
