'use client';

import Link from 'next/link';
import { TrendingUp, Github, Twitter, Mail, Youtube, Music2, Instagram, Send, Globe, Shield, FileText, LucideIcon, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const iconMap: Record<string, LucideIcon> = {
    Youtube, Instagram, Github, Send, Twitter, Mail, Music2, Globe, Shield, FileText
};

interface FooterProps {
    menus?: any[];
    socials?: Record<string, string>;
    title?: string;
    tagline?: string;
}

export default function Footer({
    menus = [],
    socials = {},
    title = 'TrendzWorld',
    tagline = 'Viral Intelligence'
}: FooterProps) {
    const currentYear = new Date().getFullYear();

    // Map menus to sections
    const sections = menus.map(menu => ({
        title: menu.name.replace('Footer ', ''),
        links: menu.items
    }));

    const socialIcons = [
        { icon: Youtube, color: 'hover:text-red-500', href: socials.youtube || '#' },
        { icon: Instagram, color: 'hover:text-pink-500', href: socials.instagram || '#' },
        { icon: Github, color: 'hover:text-purple-500', href: socials.github || '#' },
        { icon: Send, color: 'hover:text-blue-500', href: socials.telegram || '#' },
    ];

    return (
        <footer className="relative mt-24 overflow-hidden">
            {/* Design flourish - Top gradient edge */}
            <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-200 dark:via-white/20 to-transparent" />

            <div className="bg-white/30 dark:bg-black/40 backdrop-blur-3xl border-t border-white/20 dark:border-white/5">
                <div className="container-custom py-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12">

                        {/* Brand Column */}
                        <div className="lg:col-span-2 space-y-6">
                            <Link href="/" className="flex items-center gap-3 group">
                                <motion.div
                                    whileHover={{ scale: 1.05, rotate: 5 }}
                                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 via-purple-600 to-blue-500 flex items-center justify-center shadow-lg"
                                >
                                    <TrendingUp className="w-6 h-6 text-white" />
                                </motion.div>
                                <div className="flex flex-col">
                                    <span className="text-xl font-black tracking-tighter dark:text-white leading-none">
                                        {title}
                                    </span>
                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 tracking-widest uppercase mt-1">
                                        {tagline}
                                    </span>
                                </div>
                            </Link>

                            <p className="text-gray-500 dark:text-white/50 text-sm leading-relaxed max-w-sm">
                                The ultimate destination for tracking viral content across the globe.
                                We provide real-time analytics to help creators and brands stay ahead of the trend.
                            </p>

                            <div className="flex gap-3">
                                {socialIcons.map((social: any, i: number) => (
                                    <motion.a
                                        key={i}
                                        href={social.href}
                                        whileHover={{ y: -3, scale: 1.1 }}
                                        className={`w-10 h-10 rounded-2xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-center text-gray-400 dark:text-white/40 transition-all ${social.color} hover:bg-white dark:hover:bg-white/10 hover:shadow-lg`}
                                    >
                                        <social.icon className="w-5 h-5" />
                                    </motion.a>
                                ))}
                            </div>
                        </div>

                        {/* Navigation Columns */}
                        {sections.map((section: any) => (section &&
                            <div key={section.title} className="lg:col-span-1">
                                <h4 className="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white mb-6">
                                    {section.title}
                                </h4>
                                <ul className="space-y-4">
                                    {section.links.map((link: any) => (
                                        <li key={link.label}>
                                            <Link
                                                href={link.href}
                                                className="text-sm font-bold text-gray-500 dark:text-white/40 hover:text-black dark:hover:text-white transition-colors"
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}

                        {/* Newsletter Column */}
                        <div className="lg:col-span-1">
                            <h4 className="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white mb-6">
                                Update
                            </h4>
                            <div className="relative group max-w-sm">
                                <input
                                    type="email"
                                    placeholder="your@email.com"
                                    className="w-full bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all dark:text-white"
                                />
                                <button className="absolute right-2 top-2 bottom-2 px-3 bg-gradient-to-r from-red-500 to-purple-600 rounded-xl text-white hover:shadow-lg transition-shadow">
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-400 dark:text-white/20 mt-3 font-medium">
                                Get weekly trending reports directly.
                            </p>
                        </div>

                        {/* Donate Column */}
                        <div className="lg:col-span-1">
                            <h4 className="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                                <Heart className="w-4 h-4 text-red-500 fill-current" />
                                Donate
                            </h4>
                            <div className="bg-white p-2 rounded-2xl shadow-lg border border-gray-100 dark:border-white/10 dark:bg-white/5 inline-block group hover:scale-105 transition-transform duration-300">
                                <img
                                    src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://paypal.me/VanDongH"
                                    alt="Donate via PayPal"
                                    className="w-32 h-32 rounded-xl"
                                />
                            </div>
                            <a
                                href="https://paypal.me/VanDongH"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-gray-500 dark:text-white/40 font-bold mt-3 block hover:text-blue-500 transition-colors flex items-center gap-1"
                            >
                                paypal.me/VanDongH
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                            </a>
                        </div>
                    </div>

                    <div className="mt-16 pt-8 border-t border-black/5 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-6 text-[11px] font-bold text-gray-400 dark:text-white/20 uppercase tracking-widest">
                            <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> Global Version</span>
                            <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Secure Data</span>
                        </div>

                        <div className="text-[11px] font-bold text-gray-400 dark:text-white/20 uppercase tracking-widest">
                            &copy; {currentYear} <span className="text-gray-900 dark:text-white">TrendzWorld</span>. Built for Viral Growth.
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
