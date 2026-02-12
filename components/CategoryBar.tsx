'use client';

import { CATEGORIES } from '@/lib/constants';
import { motion } from 'framer-motion';

interface CategoryBarProps {
    selectedCategory: string;
    onSelect: (id: string) => void;
}

export default function CategoryBar({ selectedCategory, onSelect }: CategoryBarProps) {
    return (
        <div className="w-full relative py-2 group">
            {/* Mobile: Wrap (Show All) | Desktop: Single Line (No Scroll) */}
            <div className="flex flex-wrap md:flex-nowrap items-center justify-center gap-2 md:gap-1 lg:gap-2 px-2 w-full mx-auto pb-2">
                {CATEGORIES.map((category) => {
                    const isActive = selectedCategory === category.id;
                    return (
                        <motion.button
                            key={category.id}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onSelect(category.id)}
                            className={`
                                relative whitespace-nowrap rounded-full font-bold transition-all duration-300 flex-shrink-0 border shadow-sm
                                px-3 py-1.5 text-xs text-center
                                md:px-1.5 md:py-1.5 md:text-[10px] 
                                lg:px-2 lg:py-1.5 lg:text-xs
                                xl:px-3 xl:py-2 xl:text-sm
                                ${isActive
                                    ? 'text-white border-transparent'
                                    : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-300 border-gray-100 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 hover:text-black dark:hover:text-white dark:hover:border-white/20'
                                }
                            `}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="active-category"
                                    className="absolute inset-0 bg-gradient-to-r from-gray-900 to-black dark:from-white dark:to-gray-200 rounded-full z-0"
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
