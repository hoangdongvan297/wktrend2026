import { getRecentArticles } from '@/app/actions/article-actions';
import RelatedArticles from '@/components/RelatedArticles';

export default async function RelatedArticlesWrapper() {
    // This component will be suspended
    const articles = await getRecentArticles();
    return <RelatedArticles articles={articles} />;
}
