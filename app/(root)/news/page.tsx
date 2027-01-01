import { getNews } from "@/lib/actions/finnhub.actions";

export default async function NewsPage() {
  const news = await getNews().catch(() => []);
  return (
    <section>
      <h1 className="watchlist-title mb-6">Financial News</h1>
      <div className="watchlist-news">{news.map((article) => <a key={article.id} href={article.url} target="_blank" rel="noreferrer" className="news-item"><span className="news-tag">{article.source}</span><h2 className="news-title">{article.headline}</h2><p className="news-summary">{article.summary}</p><span className="news-cta">Read More</span></a>)}</div>
    </section>
  );
}
