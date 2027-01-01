import { getNews, getStocksDetails } from "@/lib/actions/finnhub.actions";
import { POPULAR_STOCK_SYMBOLS } from "@/lib/constants";
import Link from "next/link";

export default async function MarketSummary() {
  const symbols = POPULAR_STOCK_SYMBOLS.slice(0, 10);
  const [stocks, news] = await Promise.all([
    Promise.all(symbols.map((symbol) => getStocksDetails(symbol).catch(() => null))),
    getNews().catch(() => []),
  ]);
  return (
    <div className="space-y-10">
      <div>
        <p className="text-sm text-yellow-500 font-medium">MARKET SUMMARY</p>
        <h1 className="watchlist-title">Today&apos;s Top Stocks</h1>
      </div>
      <div className="watchlist-table overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="table-header-row">{["Company","Symbol","Price","Change","Market Cap","P/E"].map((h) => <th key={h} className="p-4">{h}</th>)}</tr></thead>
          <tbody>{stocks.filter(Boolean).map((stock) => <tr key={stock!.symbol} className="table-row"><td className="p-4">{stock!.company}</td><td className="p-4"><Link className="text-yellow-500" href={`/stocks/${stock!.symbol}`}>{stock!.symbol}</Link></td><td className="p-4">{stock!.priceFormatted}</td><td className="p-4">{stock!.changeFormatted}</td><td className="p-4">{stock!.marketCapFormatted}</td><td className="p-4">{stock!.peRatio}</td></tr>)}</tbody>
        </table>
      </div>
      <section>
        <h2 className="watchlist-title mb-5">Today&apos;s Financial News</h2>
        <div className="watchlist-news">{news.slice(0, 6).map((article) => <a key={article.id} href={article.url} target="_blank" rel="noreferrer" className="news-item"><span className="news-tag">{article.source}</span><h3 className="news-title">{article.headline}</h3><p className="news-summary">{article.summary}</p><span className="news-cta">Read More</span></a>)}</div>
      </section>
    </div>
  );
}
