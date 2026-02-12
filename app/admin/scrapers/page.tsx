'use client';

import { useState } from 'react';
import { CloudLightning, Play, RefreshCw, CheckCircle, XCircle, AlertTriangle, TrendingUp, Users, Music, Video } from 'lucide-react';

export default function ScrapersPage() {
    const [running, setRunning] = useState<string | null>(null);
    const [status, setStatus] = useState<any>({});

    const runScraper = async (type: string) => {
        setRunning(type);
        setStatus({ ...status, [type]: { status: 'running', message: 'Starting scraper...' } });

        try {
            // Mapping UI types to actual API endpoints (Cron routes)
            const endpoints: Record<string, string> = {
                youtube: '/api/cron/fetch-trending',
                velocity: '/api/cron/update-velocity',
                billionaires: '/api/cron/fetch-billionaires',
                music: '/api/cron/fetch-music', // Assuming this exists or will be added
            };

            const res = await fetch(endpoints[type], {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-cron-secret': process.env.NEXT_PUBLIC_CRON_SECRET || 'dev_secret' // In real prod, this needs careful handling
                }
            });

            if (res.ok) {
                setStatus({ ...status, [type]: { status: 'success', message: 'Update completed successfully!' } });
            } else {
                throw new Error('Failed to run scraper');
            }
        } catch (error) {
            setStatus({ ...status, [type]: { status: 'error', message: 'Error occurred during update.' } });
        } finally {
            setRunning(null);
        }
    };

    const scrapers = [
        {
            id: 'youtube',
            name: 'YouTube Trending',
            description: 'Fetch latest trending videos from 30+ countries',
            icon: Video,
            color: 'text-red-500',
            bg: 'bg-red-500/10'
        },
        {
            id: 'velocity',
            name: 'Velocity Analytics',
            description: 'Recalculate growth velocity scores for all tracked videos',
            icon: TrendingUp,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10'
        },
        {
            id: 'billionaires',
            name: 'Forbes Billionaires',
            description: 'Update real-time net worth and profiles of top billionaires',
            icon: Users,
            color: 'text-yellow-500',
            bg: 'bg-yellow-500/10'
        },
        {
            id: 'music',
            name: 'Music Charts',
            description: 'Sync Apple Music & Spotify top 100 rankings',
            icon: Music,
            color: 'text-purple-500',
            bg: 'bg-purple-500/10'
        }
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Scraper Control Panel</h1>
                <p className="text-slate-400">Manually trigger data updates and monitor scraper status</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {scrapers.map((s) => (
                    <div key={s.id} className="glass-dark p-6 rounded-2xl relative overflow-hidden group">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-xl ${s.bg}`}>
                                    <s.icon className={`w-6 h-6 ${s.color}`} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">{s.name}</h3>
                                    <p className="text-xs text-slate-500">{s.description}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => runScraper(s.id)}
                                disabled={running !== null}
                                className={`p-2 rounded-xl transition-all ${running === s.id ? 'bg-white/10 text-white animate-spin' : 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/40'
                                    } disabled:opacity-50`}
                            >
                                {running === s.id ? <RefreshCw className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                            </button>
                        </div>

                        {/* Status Message */}
                        {status[s.id] && (
                            <div className={`mt-4 p-3 rounded-xl flex items-center gap-2 text-xs font-bold transition-all animate-in slide-in-from-top-2 ${status[s.id].status === 'success' ? 'bg-green-500/10 text-green-400' :
                                    status[s.id].status === 'running' ? 'bg-blue-500/10 text-blue-400' :
                                        'bg-red-500/10 text-red-400'
                                }`}>
                                {status[s.id].status === 'success' && <CheckCircle className="w-4 h-4" />}
                                {status[s.id].status === 'running' && <RefreshCw className="w-4 h-4 animate-spin" />}
                                {status[s.id].status === 'error' && <AlertTriangle className="w-4 h-4" />}
                                {status[s.id].message}
                            </div>
                        )}

                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <CloudLightning className="w-24 h-24 text-white" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Warning Note */}
            <div className="p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20">
                <p className="text-xs text-yellow-500 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    <strong>Note:</strong> Scrapers run intensive network operations. Avoid running multiple scrapers concurrently to prevent IP rate-limiting or performance issues.
                </p>
            </div>
        </div>
    );
}
