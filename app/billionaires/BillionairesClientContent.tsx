'use client';

import { useState, useEffect, Fragment } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Search, Filter, TrendingUp, DollarSign } from 'lucide-react';
import { getBillionaires, getAvailableCountries, type Billionaire } from '@/app/actions/billionaires-actions';
import BillionaireCard from '@/components/BillionaireCard';
import BillionaireCountrySelector from '@/components/BillionaireCountrySelector';
import AdUnit from '@/components/AdUnit';

interface ClientProps {
    initialData: Billionaire[];
}

export default function BillionairesClientContent({ initialData }: ClientProps) {
    const [billionaires, setBillionaires] = useState<Billionaire[]>(initialData);
    const [countries, setCountries] = useState<string[]>([]);
    const [selectedCountry, setSelectedCountry] = useState('World');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);

    const [visibleCount, setVisibleCount] = useState(20);

    useEffect(() => {
        async function loadCountries() {
            const countryList = await getAvailableCountries();
            setCountries(countryList);
        }
        loadCountries();
    }, []);

    useEffect(() => {
        if (selectedCountry === 'World' && initialData.length > 0 && billionaires.length === initialData.length && billionaires[0].name === initialData[0].name) {
            return;
        }

        async function loadData() {
            setLoading(true);
            const data = await getBillionaires(selectedCountry);
            setBillionaires(data);
            setLoading(false);
            setVisibleCount(20);
        }
        loadData();
    }, [selectedCountry]);

    const filteredBillionaires = billionaires.filter(b =>
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.source.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const visibleBillionaires = filteredBillionaires.slice(0, visibleCount);

    const handleLoadMore = () => {
        setVisibleCount(prev => prev + 20);
    };

    return (
        <div className="min-h-screen text-gray-900 dark:text-white selection:bg-amber-400 selection:text-black">
            {/* Background handled by global CSS (Aurora) */}

            <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header Section */}
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 dark:bg-white/10 border border-black/5 dark:border-white/20 backdrop-blur-md mb-6 shadow-sm"
                    >
                        <TrendingUp className="w-4 h-4 text-amber-500" />
                        <span className="text-xs font-black tracking-widest uppercase text-gray-600 dark:text-white">Real-Time Wealth Tracker</span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-6xl md:text-9xl font-black tracking-tighter mb-6 text-gradient-primary drop-shadow-sm"
                    >
                        Billionaire <br /> Rankings
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto font-medium"
                    >
                        Tracking the world's most influential wealth in real-time.
                        Global insights, country specifics, and market dominance.
                    </motion.p>
                </div>

                {/* Search & Filter Bar - Separated & Country First */}
                <div className="sticky top-24 z-50 max-w-4xl mx-auto mb-16 px-4">
                    <div className="flex items-center gap-3">
                        {/* Country Selector (First) */}
                        <div className="relative z-50 flex-shrink-0">
                            <div className="relative bg-white/70 dark:bg-black/80 backdrop-blur-xl border border-white/40 dark:border-white/10 rounded-full shadow-lg">
                                <BillionaireCountrySelector
                                    countries={countries}
                                    selectedCountry={selectedCountry}
                                    onSelect={setSelectedCountry}
                                />
                            </div>
                        </div>

                        {/* Search Input (Second) */}
                        <div className="relative flex-1 group z-40">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 rounded-2xl blur opacity-50 group-hover:opacity-100 transition duration-500"></div>
                            <div className="relative flex items-center bg-white/70 dark:bg-black/80 backdrop-blur-xl border border-white/40 dark:border-white/10 rounded-2xl shadow-xl p-1">
                                <div className="pl-4 pr-3">
                                    <Search className="w-5 h-5 text-gray-400 dark:text-white/40 group-focus-within:text-amber-500 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search billionaires..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="flex-1 bg-transparent border-none text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-white/20 focus:outline-none h-11 text-base min-w-0"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Leaderboard Grid */}
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="h-[350px] rounded-[2.5rem] bg-white/40 dark:bg-white/5 animate-pulse border border-white/20 dark:border-white/10" />
                            ))}
                        </motion.div>
                    ) : (
                        <>
                            <motion.div
                                key="grid"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                            >
                                {visibleBillionaires.map((b, index) => (
                                    <Fragment key={b.name || index}>
                                        {/* Insert Ad after 6th item (index 5) - end of 2nd row on large screens */}
                                        {index === 6 && (
                                            <div className="col-span-full py-8">
                                                <AdUnit slot="article" className="max-w-4xl mx-auto" />
                                            </div>
                                        )}
                                        <BillionaireCard
                                            key={`${b.rank}-${b.name}`}
                                            billionaire={b}
                                            // Reset delay logic: modulo 20 so new batches start fast
                                            delay={(index % 20) * 0.05}
                                        />
                                    </Fragment>
                                ))}
                            </motion.div>

                            {visibleCount < filteredBillionaires.length && (
                                <div className="mt-16 text-center">
                                    <button
                                        onClick={handleLoadMore}
                                        className="px-8 py-4 rounded-full bg-white/50 dark:bg-white/10 border border-black/5 dark:border-white/10 backdrop-blur-md text-gray-900 dark:text-white font-bold uppercase tracking-widest hover:bg-white/80 dark:hover:bg-white/20 transition-all hover:scale-105 active:scale-95 shadow-lg"
                                    >
                                        Load More Billionaires
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </AnimatePresence>

                {filteredBillionaires.length === 0 && !loading && (
                    <div className="text-center py-40">
                        <DollarSign className="w-16 h-16 text-gray-300 dark:text-white/10 mx-auto mb-4" />
                        <p className="text-gray-400 dark:text-white/40 font-bold uppercase tracking-widest">No billionaires found in this segment</p>
                    </div>
                )}
            </main>

            {/* Premium Decor Footer */}
            <footer className="relative z-10 border-t border-black/5 dark:border-white/10 py-20 px-4">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 opacity-40">
                    <span className="text-xs font-black tracking-tighter uppercase text-gray-500 dark:text-white">TrendzWorld Elite Analytics</span>
                    <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white">
                        <a href="#" className="hover:text-black dark:hover:text-white transition-colors">Data Source: Forbes</a>
                        <a href="#" className="hover:text-black dark:hover:text-white transition-colors">Terms of Wealth</a>
                    </div>
                </div>
            </footer>
        </div>);
}
