import Link from 'next/link';
import NextImage from 'next/image';
import { Calendar, Clock, Eye, Facebook, Twitter, Linkedin, ChevronLeft, Share2 } from 'lucide-react';
import { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { generateArticleMetadata, generateArticleSchema, generateBreadcrumbSchema } from '@/lib/metadata';
import { getArticleBySlugAction, getRelatedArticlesAction } from '@/app/actions/blog-actions';
import AdUnit from '@/components/AdUnit';

// Generate metadata for SEO
export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;

    const article = await getArticleBySlugAction(slug);

    if (!article) {
        return {
            title: 'Article Not Found',
            description: 'The requested article could not be found.',
        }
    }

    return generateArticleMetadata({
        title: article.title,
        description: article.excerpt || article.metaDescription,
        slug,
        publishedAt: article.publishedAt,
        imageUrl: article.featuredImage,
    });
}

export default async function BlogArticlePage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const article = await getArticleBySlugAction(slug);

    if (!article) {
        return (
            <div className="min-h-screen pt-32 text-center">
                <h1 className="text-4xl font-bold">Article Not Found</h1>
                <Link href="/blog" className="text-blue-500 hover:underline mt-4 block">Return to Blog</Link>
            </div>
        )
    }

    const relatedArticles = await getRelatedArticlesAction(article.category, slug);

    return (
        <div className="relative min-h-screen pb-20">
            {/* Structured Data for SEO */}
            <StructuredData
                data={generateArticleSchema({
                    title: article.title,
                    description: article.content.substring(0, 150),
                    slug: article.slug,
                    publishedAt: article.publishedAt,
                    imageUrl: article.featuredImage,
                })}
            />
            <StructuredData
                data={generateBreadcrumbSchema([
                    { name: 'Home', item: '/' },
                    { name: 'News', item: '/blog' },
                    { name: article.title, item: `/blog/${article.slug}` },
                ])}
            />

            <main className="relative z-10 pt-10">
                <div className="container-custom">
                    {/* Header Ad */}
                    <div className="mb-8">
                        <AdUnit slot="header" />
                    </div>

                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm font-bold text-gray-600 dark:text-white/60 hover:text-black dark:hover:text-white transition-all mb-10 backdrop-blur-md"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        Back to News
                    </Link>

                    <div className="max-w-4xl mx-auto">
                        {/* Article Header */}
                        <header className="mb-12">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="px-3 py-1 rounded-lg bg-blue-600/10 border border-blue-600/20 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
                                    {article.category}
                                </span>
                            </div>

                            <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white leading-[1.1] mb-8 tracking-tight">
                                {article.title}
                            </h1>

                            <div className="flex flex-wrap items-center justify-between gap-6 pb-8 border-b border-black/5 dark:border-white/10">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-lg">
                                        AI
                                    </div>
                                    <div>
                                        <p className="text-gray-900 dark:text-white font-black text-sm">{article.author || 'TrendzWorld'}</p>
                                        <p className="text-gray-400 dark:text-white/40 text-[11px] font-bold uppercase tracking-wider">Editor</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 text-[11px] font-black uppercase tracking-widest text-gray-400 dark:text-white/40">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-blue-500" />
                                        {new Date(article.publishedAt).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-purple-500" />
                                        {article.readTime}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Eye className="w-4 h-4 text-emerald-500" />
                                        {article.views.toLocaleString()} views
                                    </div>
                                </div>
                            </div>
                        </header>

                        <div className="relative aspect-video rounded-3xl overflow-hidden mb-16 shadow-2xl border border-black/5 dark:border-white/10">
                            <NextImage
                                src={article.featuredImage}
                                alt={article.title}
                                fill
                                className="object-cover"
                                priority
                            />
                        </div>

                        {/* Content */}
                        <article className="glossy-card p-8 sm:p-12 mb-16">
                            <div className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-black prose-headings:tracking-tight prose-p:text-gray-600 dark:prose-p:text-white/70 prose-p:leading-relaxed prose-strong:text-gray-900 dark:prose-strong:text-white prose-blockquote:border-blue-600 prose-blockquote:bg-blue-600/5 prose-blockquote:p-6 prose-blockquote:rounded-2xl">
                                <div
                                    dangerouslySetInnerHTML={{
                                        __html: article.content
                                            .replace(/^# (.+)$/gm, '<h1 class="text-4xl font-black text-gray-900 dark:text-white mb-6">$1</h1>')
                                            .replace(/^## (.+)$/gm, '<h2 class="text-3xl font-black text-gray-900 dark:text-white mt-12 mb-4">$1</h2>')
                                            .replace(/^### (.+)$/gm, '<h3 class="text-2xl font-black text-gray-900 dark:text-white mt-8 mb-3">$1</h3>')
                                            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                                            .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-blue-600 bg-blue-500/5 p-6 rounded-2xl italic">"$1"</blockquote>')
                                            .replace(/^- (.+)$/gm, '<li class="ml-6 flex items-center gap-2 mb-2 font-medium text-gray-600 dark:text-white/70"><span class="w-2 h-2 rounded-full bg-blue-600"></span>$1</li>')
                                            .replace(/\n\n/g, '</p><p class="mb-4">')
                                            .replace(/^(.+)$/gm, '<p class="mb-4">$1</p>'),
                                    }}
                                />
                            </div>

                            {/* Article Bottom Ad */}
                            <div className="my-8">
                                <AdUnit slot="article" />
                            </div>

                            {/* Share & Interaction */}
                            <div className="mt-16 pt-8 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-6">
                                <div className="flex items-center gap-4">
                                    <span className="text-[11px] font-black uppercase tracking-widest text-gray-400">Share article:</span>
                                    <div className="flex items-center gap-2">
                                        <button className="w-10 h-10 rounded-xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-center text-gray-500 dark:text-white/40 hover:bg-[#1877F2] hover:text-white transition-all">
                                            <Facebook className="w-4 h-4" />
                                        </button>
                                        <button className="w-10 h-10 rounded-xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-center text-gray-500 dark:text-white/40 hover:bg-[#1DA1F2] hover:text-white transition-all">
                                            <Twitter className="w-4 h-4" />
                                        </button>
                                        <button className="w-10 h-10 rounded-xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-center text-gray-500 dark:text-white/40 hover:bg-[#0A66C2] hover:text-white transition-all">
                                            <Linkedin className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <button
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 text-xs font-black uppercase tracking-widest text-gray-600 dark:text-white/60 hover:text-black dark:hover:text-white transition-all hover:scale-105 active:scale-95"
                                >
                                    <Share2 className="w-4 h-4" />
                                    Copy Link
                                </button>
                            </div>
                        </article>

                        {/* Related Articles */}
                        <section className="mt-20">
                            <div className="flex items-center gap-3 mb-10">
                                <span className="w-2 h-8 bg-emerald-500 rounded-full" />
                                <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">More Viral Insights</h2>
                            </div>

                            <div className="grid md:grid-cols-2 gap-8">
                                {relatedArticles.map((related) => (
                                    <Link
                                        key={related.slug}
                                        href={`/blog/${related.slug}`}
                                        className="glossy-card block group p-6 sm:p-8"
                                    >
                                        <span className="inline-block px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-black uppercase tracking-widest mb-4">
                                            {related.category}
                                        </span>
                                        <h3 className="text-xl font-black text-gray-900 dark:text-white leading-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                            {related.title}
                                        </h3>
                                        <div className="mt-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-emerald-500 transition-colors">
                                            Read article <ChevronLeft className="w-3 h-3 rotate-180" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>

                        {/* Programmatic SEO - Internal Linking */}
                        <section className="mt-20 pt-16 border-t border-black/5 dark:border-white/10">
                            <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-8 text-center">TrendzWorld Global Hub</h2>
                            <div className="flex flex-wrap justify-center gap-3">
                                {[
                                    { id: 'VN', name: 'Vietnam', flag: '🇻🇳' },
                                    { id: 'US', name: 'USA', flag: '🇺🇸' },
                                    { id: 'JP', name: 'Japan', flag: '🇯🇵' },
                                    { id: 'KR', name: 'Korea', flag: '🇰🇷' },
                                    { id: 'TH', name: 'Thailand', flag: '🇹🇭' },
                                    { id: 'BR', name: 'Brazil', flag: '🇧🇷' },
                                    { id: 'GB', name: 'UK', flag: '🇬🇧' },
                                ].map(c => (
                                    <Link
                                        key={c.id}
                                        href={`/trending/${c.id.toLowerCase()}`}
                                        className="px-4 py-2 rounded-xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 text-xs font-bold text-gray-500 dark:text-white/40 hover:text-black dark:hover:text-white transition-all backdrop-blur-md"
                                    >
                                        {c.flag} Trending in {c.name}
                                    </Link>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}
