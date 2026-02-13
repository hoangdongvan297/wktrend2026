'use client';

import Link from 'next/link';
import Image from 'next/image';
import { FileText, Calendar, Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function RelatedArticles({ articles }: { articles: any[] }) {
    if (!articles || articles.length === 0) return null;

    return (
        <div className="glossy-card bg-white/80 backdrop-blur-xl border border-white/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-500" />
                Latest Articles
            </h3>
            <div className="space-y-4">
                {articles.map((article) => (
                    <Link
                        key={article._id}
                        href={`/blog/${article.slug}`}
                        className="flex gap-3 group hover:bg-black/5 p-2 rounded-lg transition-colors"
                    >
                        <div className="relative w-24 aspect-video rounded-md overflow-hidden bg-gray-200 flex-shrink-0">
                            <Image
                                src={article.featuredImage || '/placeholder.svg'}
                                alt={article.title}
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-tight group-hover:text-emerald-600 transition-colors">
                                {article.title}
                            </h4>
                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                <span className="flex items-center gap-1">
                                    <Eye className="w-3 h-3" />
                                    {article.viewCount || 0}
                                </span>
                                <span>•</span>
                                <span>{article.publishedAt ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true }) : 'recently'}</span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
