'use client';

import Link from 'next/link';
import AdUnit from '@/components/AdUnit';
import { Calendar, Clock, Eye, FileText, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateBreadcrumbSchema } from '@/lib/metadata';
import StructuredData from '@/components/StructuredData';

interface BlogContentProps {
    allArticles: any[];
}

export default function BlogContent({ allArticles }: BlogContentProps) {
    if (!allArticles || allArticles.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">No articles found</h2>
                    <p>Check back later for trending updates.</p>
                </div>
            </div>
        )
    }

    const featuredArticle = allArticles[0];
    const articles = allArticles.slice(1);

    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: 'Home', item: '/' },
        { name: 'News', item: '/blog' },
    ]);

    return (
        <div className="relative min-h-screen pb-20">
            <StructuredData data={breadcrumbSchema} />
            <main className="relative z-10">
                {/* Hero Section */}
                <div className="relative py-20 mb-8 overflow-hidden">
                    <div className="container-custom relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-black text-[11px] uppercase tracking-widest mb-6 backdrop-blur-md"
                        >
                            <FileText className="w-4 h-4" />
                            <span>Trending Intelligence</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-5xl md:text-7xl font-black tracking-tight mb-6 dark:text-white"
                        >
                            TrendzWorld <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">Blog</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-lg md:text-xl text-gray-500 dark:text-white/60 max-w-2xl mx-auto font-medium"
                        >
                            Insights, trends, and deep dives into the world of viral content. Stay ahead of the viral wave.
                        </motion.p>
                    </div>
                </div>

                <div className="container-custom mb-16">
                    <AdUnit slot="header" />
                </div>

                <div className="container-custom space-y-20">
                    {/* Featured Article */}
                    <section>
                        <div className="flex items-center gap-3 mb-8">
                            <span className="w-2 h-8 bg-blue-600 rounded-full" />
                            <h2 className="text-3xl font-black tracking-tight dark:text-white">Featured Insight</h2>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Link
                                href={`/blog/${featuredArticle.slug}`}
                                className="glossy-card block overflow-hidden group p-4 sm:p-6"
                            >
                                <div className="grid md:grid-cols-2 gap-8">
                                    <div className="relative aspect-video overflow-hidden rounded-2xl shadow-2xl">
                                        <img
                                            src={featuredArticle.featuredImage || featuredArticle.coverImage}
                                            alt={featuredArticle.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                        <div className="absolute top-4 left-4">
                                            <span className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg">
                                                {featuredArticle.category}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-center py-4">
                                        <h3 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-4 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight">
                                            {featuredArticle.title}
                                        </h3>
                                        <p className="text-gray-500 dark:text-white/60 mb-8 line-clamp-3 text-lg font-medium">
                                            {featuredArticle.excerpt}
                                        </p>

                                        <div className="flex items-center gap-6 text-xs font-black uppercase tracking-widest text-gray-400 dark:text-white/40">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-blue-500" />
                                                {new Date(featuredArticle.publishedAt).toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-purple-500" />
                                                {featuredArticle.readTime}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Eye className="w-4 h-4 text-emerald-500" />
                                                {featuredArticle.views.toLocaleString()} views
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    </section>

                    {/* All Articles */}
                    <section>
                        <div className="flex items-center justify-between mb-10 border-b border-black/5 dark:border-white/10 pb-6">
                            <div className="flex items-center gap-3">
                                <span className="w-2 h-8 bg-indigo-600 rounded-full" />
                                <h2 className="text-3xl font-black tracking-tight dark:text-white">Recent Articles</h2>
                            </div>
                            <button className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400 hover:opacity-70 transition-opacity">
                                View all stories
                            </button>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {articles.map((article: any, index: number) => (
                                <>
                                    {/* Insert Ad after 3rd item (index 2) */}
                                    {index === 3 && (
                                        <div className="col-span-full py-8">
                                            <AdUnit slot="article" className="max-w-4xl mx-auto" />
                                        </div>
                                    )}
                                    <motion.div
                                        key={article.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4 + (index * 0.1) }}
                                    >
                                        <Link
                                            href={`/blog/${article.slug}`}
                                            className="glossy-card block group h-full flex flex-col p-4 sm:p-5"
                                        >
                                            <div className="relative aspect-video overflow-hidden rounded-xl mb-6 shadow-lg">
                                                <img
                                                    src={article.featuredImage || article.coverImage}
                                                    alt={article.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                                <div className="absolute top-3 left-3">
                                                    <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-widest border border-white/10">
                                                        {article.category}
                                                    </span>
                                                </div>
                                            </div>

                                            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-4 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-tight">
                                                {article.title}
                                            </h3>

                                            <p className="text-gray-500 dark:text-white/60 text-sm mb-6 line-clamp-2 font-medium flex-grow">
                                                {article.excerpt}
                                            </p>

                                            <div className="flex items-center justify-between pt-4 border-t border-black/5 dark:border-white/10 mt-auto">
                                                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        {new Date(article.publishedAt).toLocaleDateString()}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {article.readTime}
                                                    </span>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-blue-500 group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </Link>
                                    </motion.div>
                                </>
                            ))}
                        </div>
                    </section>

                    {/* Newsletter CTA */}
                    <motion.section
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="glossy-card text-center py-16 px-8 relative overflow-hidden"
                    >
                        {/* Background decor */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full -mr-32 -mt-32" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 blur-[100px] rounded-full -ml-32 -mb-32" />

                        <div className="relative z-10">
                            <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">
                                Viral Intelligence in Your Inbox
                            </h2>
                            <p className="text-gray-500 dark:text-white/60 mb-10 max-w-xl mx-auto text-lg font-medium">
                                Get weekly trending reports and algorithm insights delivered directly to you.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    className="flex-1 px-6 py-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold"
                                />
                                <button className="px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-sm uppercase tracking-widest hover:shadow-2xl transition-all hover:-translate-y-1">
                                    Subscribe Now
                                </button>
                            </div>
                        </div>
                    </motion.section>
                </div>
            </main>
        </div>
    );
}
