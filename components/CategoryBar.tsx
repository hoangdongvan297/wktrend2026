'use client';

import { CATEGORIES } from '@/lib/constants';
import { motion } from 'framer-motion';

interface CategoryBarProps {
    selectedCategory: string;
    onSelect: (id: string) => void;
}

export default function CategoryBar({ selectedCategory, onSelect }: CategoryBarProps) {
    return (
        <div className="w-full relative py-2">
            <div className="flex items-center justify-start md:justify-between gap-2 md:gap-3 overflow-x-auto md:overflow-visible scrollbar-hide px-2">
                {CATEGORIES.map((category) => {
                    const isActive = selectedCategory === category.id;
                    return (
                        <motion.button
                            key={category.id}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onSelect(category.id)}
                            className={`
                                relative whitespace-nowrap px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-[11px] md:text-[14px] font-bold transition-colors duration-300 flex-shrink-0 md:flex-1 border
                                ${isActive
                                    ? 'text-white border-transparent'
                                    : 'bg-white/40 dark:bg-white/5 backdrop-blur-md text-gray-500 dark:text-gray-400 border-white/40 dark:border-white/5 hover:text-black dark:hover:text-white'
                                }
                            `}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="active-category"
                                    className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-800 to-black dark:from-white dark:via-gray-100 dark:to-gray-300 rounded-xl z-0 shadow-xl"
                                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <span className={`relative z-10 ${isActive ? 'dark:text-black' : ''}`}>
                                {category.name}
                            </span>
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
}
