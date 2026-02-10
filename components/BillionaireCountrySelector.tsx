'use client';

import { useState, useRef, useEffect } from 'react';
import { Globe, Search, ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SUPPORTED_REGIONS } from '@/config/regions';

interface BillionaireCountrySelectorProps {
    countries: string[]; // List of full country names available in DB
    selectedCountry: string;
    onSelect: (country: string) => void;
}

export default function BillionaireCountrySelector({ countries, selectedCountry, onSelect }: BillionaireCountrySelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Helpers to get code/flag from full name
    const getCountryMeta = (name: string) => {
        if (name === 'World') return { code: 'World', flag: '🌍', name: 'World' };

        // Try to find exact match
        const region = SUPPORTED_REGIONS.find(r => r.name.toLowerCase() === name.toLowerCase());
        if (region) return { code: region.code, flag: `https://flagcdn.com/w40/${region.code.toLowerCase()}.png`, name: region.name, isImage: true };

        // Fallback checks for common differences (e.g. "USA" vs "United States")
        if (name === 'USA' || name === 'United States') return { code: 'US', flag: 'https://flagcdn.com/w40/us.png', name: 'United States', isImage: true };
        if (name === 'China') return { code: 'CN', flag: 'https://flagcdn.com/w40/cn.png', name: 'China', isImage: true };

        // Generic fallback
        return { code: name.substring(0, 2).toUpperCase(), flag: '🌐', name: name, isImage: false };
    };

    const currentMeta = getCountryMeta(selectedCountry);

    // Filter available countries
    const filteredCountries = countries.filter(c =>
        c.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            setTimeout(() => inputRef.current?.focus(), 50);
        }

        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    return (
        <div className="relative" ref={containerRef}>
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-3 px-5 py-3 rounded-full transition-all border group ${isOpen
                    ? 'bg-white text-black border-white shadow-lg'
                    : 'bg-white/40 dark:bg-white/10 text-gray-900 dark:text-white hover:bg-white/60 dark:hover:bg-white/20 border-black/5 dark:border-white/20'
                    }`}
            >
                <div className="relative w-6 h-4 rounded-sm overflow-hidden shadow-sm flex-shrink-0 flex items-center justify-center">
                    {currentMeta.isImage ? (
                        <img
                            src={currentMeta.flag}
                            alt={currentMeta.name}
                            className="object-cover w-full h-full"
                        />
                    ) : (
                        <span className="text-sm">{currentMeta.flag}</span>
                    )}
                </div>
                <span className="text-base font-bold">
                    {currentMeta.code}
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full left-0 mt-3 w-80 bg-white/90 dark:bg-[#1e1e1e] border border-black/5 dark:border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
                    >
                        {/* Search */}
                        <div className="p-4 border-b border-black/5 dark:border-white/10">
                            <div className="relative">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Search country..."
                                    className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* List */}
                        <div className="max-h-80 overflow-y-auto custom-scrollbar p-2">
                            {filteredCountries.map((country) => {
                                const meta = getCountryMeta(country);
                                const isSelected = selectedCountry === country;
                                return (
                                    <button
                                        key={country}
                                        onClick={() => {
                                            onSelect(country);
                                            setIsOpen(false);
                                            setSearchTerm('');
                                        }}
                                        className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all text-left mb-1 ${isSelected
                                            ? 'bg-black/5 dark:bg-white/10 text-gray-900 dark:text-white'
                                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                                            }`}
                                    >
                                        <div className="w-7 h-5 rounded-sm overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-gray-800 flex items-center justify-center border border-black/5 dark:border-white/5">
                                            {meta.isImage ? (
                                                <img src={meta.flag} alt={country} className="object-cover w-full h-full" loading="lazy" />
                                            ) : (
                                                <span className="text-xs">{meta.flag}</span>
                                            )}
                                        </div>
                                        <span className="text-base font-medium truncate flex-1">{country}</span>
                                        {isSelected && <Check className="w-5 h-5 text-amber-500" />}
                                    </button>
                                );
                            })}
                            {filteredCountries.length === 0 && (
                                <div className="text-center py-6 text-gray-500 text-sm">No results</div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
