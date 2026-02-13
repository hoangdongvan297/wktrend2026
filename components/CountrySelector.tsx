'use client';

import { useState, useRef, useEffect } from 'react';
import { Globe, Search, X, Check, ChevronDown } from 'lucide-react';
import { SUPPORTED_REGIONS } from '@/config/regions';
import { motion } from 'framer-motion';

interface CountrySelectorProps {
    selectedCountry: string;
    onSelect: (code: string) => void;
}

export default function CountrySelector({ selectedCountry, onSelect }: CountrySelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const currentCountry = SUPPORTED_REGIONS.find(c => c.code === selectedCountry) || SUPPORTED_REGIONS[0];

    // Filter logic
    const filteredCountries = SUPPORTED_REGIONS.filter(country =>
        country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        country.code.toLowerCase().includes(searchTerm.toLowerCase())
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
            // Focus input when opening
            setTimeout(() => inputRef.current?.focus(), 50);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="relative" ref={containerRef}>
            {/* Trigger Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 px-3 py-2 rounded-2xl transition-all border group ${isOpen
                    ? 'bg-white/20 border-white/30 shadow-lg'
                    : 'bg-white/50 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 border-black/5 dark:border-white/10'
                    }`}
            >
                <div className="relative w-7 h-5 rounded-sm overflow-hidden shadow-sm flex-shrink-0">
                    <img
                        src={`https://flagcdn.com/w40/${currentCountry.code.toLowerCase()}.png`}
                        alt={currentCountry.name}
                        className="object-cover w-full h-full"
                    />
                </div>
                <span className="text-base font-bold text-gray-700 dark:text-gray-200 transition-colors">
                    {currentCountry.code}
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-500 ${isOpen ? 'rotate-180' : ''}`} />
            </motion.button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute top-full right-0 mt-3 w-80 bg-[#1e1e1e] border border-white/10 rounded-2xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">

                    {/* Header highlight line */}
                    <div className="h-1 w-full bg-gradient-to-r from-red-500 via-purple-500 to-blue-500"></div>

                    {/* Search Bar */}
                    <div className="p-3 border-b border-white/10">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                ref={inputRef}
                                type="text"
                                placeholder="Search country..."
                                className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-gray-500 transition-colors"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Country List */}
                    <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-1">
                        <div className="flex flex-col gap-0.5">
                            {filteredCountries.map((country) => {
                                const isSelected = selectedCountry === country.code;
                                return (
                                    <button
                                        key={country.code}
                                        onClick={() => {
                                            onSelect(country.code);
                                            setIsOpen(false);
                                            setSearchTerm('');
                                        }}
                                        className={`flex items-center gap-3 p-2 rounded-xl transition-all text-left ${isSelected
                                            ? 'bg-gradient-to-r from-red-500/10 to-transparent border-l-2 border-red-500 pl-[7px]' // Account for border width difference
                                            : 'hover:bg-white/5 border-l-2 border-transparent'
                                            }`}
                                    >
                                        {/* Flag */}
                                        <div className="w-6 h-4 rounded overflow-hidden shadow-sm flex-shrink-0 bg-gray-700">
                                            <img
                                                src={`https://flagcdn.com/w40/${country.code.toLowerCase()}.png`}
                                                alt={country.name}
                                                className="object-cover w-full h-full"
                                                loading="lazy"
                                            />
                                        </div>

                                        {/* Text Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className={`text-base font-medium truncate ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                                                {country.name}
                                            </div>
                                        </div>

                                        {/* Selection Indicator */}
                                        {isSelected && (
                                            <Check className="w-4 h-4 text-red-500" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {filteredCountries.length === 0 && (
                            <div className="text-center py-8">
                                <Globe className="w-8 h-8 text-gray-700 mx-auto mb-2" />
                                <p className="text-gray-500 text-xs">No countries found</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-2 bg-white/5 border-t border-white/10 text-center">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">
                            Select Region
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
