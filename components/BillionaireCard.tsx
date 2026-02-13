'use client';

import { motion } from 'framer-motion';
import { TrendingUp, User, MapPin, Briefcase } from 'lucide-react';
import type { Billionaire } from '@/app/actions/billionaires-actions';

export default function BillionaireCard({ billionaire, delay = 0 }: { billionaire: Billionaire, delay?: number }) {
    const isTop3 = billionaire.rank <= 3;
    const isUp = billionaire.change.includes('▲');

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay }}
            whileHover={{ y: -8, scale: 1.02 }}
            className={`group relative p-6 mt-8 transition-all duration-500
                ${billionaire.rank === 1 ? 'scale-[1.05]' : ''}
            `}
        >
            {/* Inner Glass Container with Overflow Hidden */}
            <div className={`absolute inset-0 overflow-hidden rounded-[2.5rem] backdrop-blur-[32px] border-2 shadow-2xl transition-all duration-500
                ${billionaire.rank === 1 ? 'bg-gradient-to-br from-amber-400/20 to-white/60 dark:to-transparent border-amber-400 shadow-[0_20px_60px_rgba(251,191,36,0.3)]' :
                    isTop3 ? 'bg-white/60 dark:bg-white/10 border-black/10 dark:border-white/40' : 'bg-white/40 dark:bg-white/5 border-black/5 dark:border-white/20'}
            `} />

            {/* Background Glow - Contained inside the glass container */}
            <div className={`absolute -right-10 -top-10 w-40 h-40 rounded-full blur-[80px] opacity-30 pointer-events-none
                ${billionaire.rank === 1 ? 'bg-amber-400 animate-pulse' :
                    billionaire.rank === 2 ? 'bg-cyan-400' :
                        billionaire.rank === 3 ? 'bg-fuchsia-400' :
                            'bg-gray-200 dark:bg-white/5'}
            `} />

            {/* Top Section: Rank, Image and Worth */}
            <div className="flex items-start justify-between mb-6 relative z-10">
                {/* Rank & Image Wrapper */}
                <div className="relative">
                    {/* Golden Shine Effect for Rank 1 */}
                    {billionaire.rank === 1 && (
                        <div className="absolute inset-0 bg-gradient-to-tr from-amber-400/40 via-transparent to-white/40 blur-2xl opacity-50 animate-pulse pointer-events-none" />
                    )}

                    {/* Profile Image with Ring */}
                    <div className={`relative w-24 h-24 md:w-28 md:h-28 rounded-[2.5rem] overflow-hidden border-2 mb-2 p-1.5 transition-all duration-700
                        ${billionaire.rank === 1 ? 'border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.6)] scale-110 -rotate-3' :
                            billionaire.rank === 2 ? 'border-cyan-400' :
                                billionaire.rank === 3 ? 'border-fuchsia-400' :
                                    'border-white/50 dark:border-white/20'}
                    `}>
                        <div className="w-full h-full rounded-[2.2rem] overflow-hidden bg-gray-100 dark:bg-white/5 shadow-inner">
                            {billionaire.image ? (
                                <img src={billionaire.image} alt={billionaire.name} className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-500" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 dark:from-white/10 to-transparent text-gray-400 dark:text-white/20">
                                    <User className="w-10 h-10" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Rank Badge */}
                    <div className={`absolute -bottom-2 -right-4 flex items-center justify-center w-12 h-12 rounded-2xl border-2 backdrop-blur-2xl shadow-2xl z-20 transition-transform duration-500
                        ${billionaire.rank === 1 ? 'bg-amber-400 border-white text-black font-black scale-125 shadow-[0_0_30px_rgba(251,191,36,0.8)]' :
                            billionaire.rank === 2 ? 'bg-cyan-400 border-white text-black font-black' :
                                billionaire.rank === 3 ? 'bg-fuchsia-400 border-white text-white font-black' :
                                    'bg-white border-transparent text-black font-black'}
                    `}>
                        <span className="text-xl tracking-tighter">{billionaire.rank}</span>
                    </div>

                    {/* Rank 1 Crown - Floating ABOVE the card edge */}
                    {billionaire.rank === 1 && (
                        <motion.div
                            animate={{
                                y: [0, -10, 0],
                                rotate: [0, 5, -5, 0],
                                scale: [1, 1.1, 1]
                            }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -top-14 left-1/2 -translate-x-1/2 text-6xl z-[60] pointer-events-none drop-shadow-[0_10px_15px_rgba(251,191,36,0.8)]"
                        >
                            <span className="relative">
                                👑
                                <span className="absolute inset-0 bg-amber-400 blur-2xl opacity-30 animate-pulse" />
                            </span>
                        </motion.div>
                    )}
                </div>

                {/* Net Worth Info */}
                <div className="flex flex-col items-end pt-2">
                    <span className="text-xs uppercase font-black tracking-widest text-gray-500 dark:text-white/40 mb-1">Net Worth</span>
                    <span className={`font-black tracking-tighter drop-shadow-sm
                        ${billionaire.rank === 1 ? 'text-4xl text-amber-500 dark:text-amber-400 underline decoration-amber-400/30 underline-offset-8' :
                            'text-3xl text-gray-900 dark:text-white'}
                    `}>
                        {billionaire.netWorth}
                    </span>
                    <div className={`flex items-center gap-1.5 text-xs font-black mt-3 px-3 py-1 rounded-lg border backdrop-blur-md
                        ${isUp ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-400/20 border-emerald-400/40 shadow-[0_0_15px_rgba(52,211,153,0.2)]' :
                            billionaire.change === '$0' ? 'text-gray-400 dark:text-white/40 bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10' :
                                'text-rose-600 dark:text-rose-400 bg-rose-400/20 border-rose-400/40 shadow-[0_0_15px_rgba(251,113,133,0.2)]'}
                    `}>
                        {billionaire.change}
                    </div>
                </div>
            </div>

            {/* Profile Info */}
            <div className="space-y-5 relative z-10">
                <h3 className={`text-2xl md:text-3xl font-black leading-tight transition-all duration-300 drop-shadow-sm
                    text-gray-900 dark:text-white
                    group-hover:tracking-tight group-hover:scale-[1.02]
                `}>
                    {billionaire.name}
                </h3>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-2.5 text-gray-600 dark:text-white/80 bg-white/40 dark:bg-white/5 p-2 rounded-xl border border-black/5 dark:border-white/5 group-hover:bg-white/60 dark:group-hover:bg-white/10 transition-colors">
                        <User className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                        <span className="text-xs font-black uppercase tracking-tight">{billionaire.age} Yrs</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-gray-600 dark:text-white/80 bg-white/40 dark:bg-white/5 p-2 rounded-xl border border-black/5 dark:border-white/5 group-hover:bg-white/60 dark:group-hover:bg-white/10 transition-colors">
                        <MapPin className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
                        <span className="text-xs font-black uppercase tracking-tight truncate">{billionaire.country}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-700 dark:text-white col-span-2 bg-gradient-to-r from-white/40 dark:from-white/10 to-transparent p-3 rounded-2xl border border-black/5 dark:border-white/10 group-hover:border-black/10 dark:group-hover:border-white/20 transition-all">
                        <Briefcase className="w-5 h-5 text-fuchsia-500 dark:text-fuchsia-400" />
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase font-black text-gray-400 dark:text-white/30 tracking-widest">Source</span>
                            <span className="text-sm font-black tracking-tight underline decoration-fuchsia-500/30 underline-offset-4">
                                {billionaire.source}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Animated Underline Glow for Top 3 */}
            <div className={`absolute bottom-0 left-0 w-full h-[8px] opacity-60 blur-[4px] rounded-full translate-y-1/2 z-10
                ${billionaire.rank === 1 ? 'bg-gradient-to-r from-transparent via-amber-400 to-transparent' :
                    billionaire.rank === 2 ? 'bg-gradient-to-r from-transparent via-cyan-400 to-transparent' :
                        billionaire.rank === 3 ? 'bg-gradient-to-r from-transparent via-fuchsia-400 to-transparent' :
                            'bg-transparent'}
            `} />
        </motion.div>
    );
}
