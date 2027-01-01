import { Star } from "lucide-react";
import { searchStocks } from "@/lib/actions/finnhub.actions";

import { getWatchlistWithData } from "@/lib/actions/watchlist.actions";

import SearchCommand from "@/components/search_command";
import { WatchlistTable } from "@/components/watchlistTable";
import AlertsList from "@/components/alertsList";

const Watchlist = async () => {
  const watchlist = await getWatchlistWithData();
  const initialStocks = await searchStocks();

  return (
    <section className="watchlist-container">
      <div className="watchlist">
        {watchlist.length === 0 ? (
          <section className="flex watchlist-empty-container">
            <div className="watchlist-empty">
              <Star className="watchlist-star" />
              <h2 className="empty-title">Your watchlist is empty</h2>
              <p className="empty-description">
                Start building your watchlist by searching for stocks and
                clicking the star icon to add them.
              </p>
            </div>
            <SearchCommand initialStocks={initialStocks} />
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="watchlist-title">Watchlist</h2>
              <SearchCommand initialStocks={initialStocks} />
            </div>
            <WatchlistTable watchlist={watchlist} />
          </>
        )}
      </div>
      <div className="watchlist-alerts">
        <h2 className="watchlist-title">Alerts</h2>
        <AlertsList />
      </div>
    </section>
  );
};

export default Watchlist;
