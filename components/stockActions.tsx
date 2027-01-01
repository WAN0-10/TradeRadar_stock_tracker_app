"use client";

import { useState } from "react";
import WatchlistButton from "./WatchlistButton";
import AlertModal from "./alertModal";
import { Button } from "./ui/button";

export default function StockActions({
  symbol,
  company,
  isInWatchlist,
}: {
  symbol: string;
  company: string;
  isInWatchlist: boolean;
}) {
  const [alertOpen, setAlertOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <WatchlistButton symbol={symbol} company={company} isInWatchlist={isInWatchlist} type="button" />
      <Button onClick={() => setAlertOpen(true)} className="yellow-btn w-full">Create Alert</Button>
      <AlertModal open={alertOpen} onOpenChange={setAlertOpen} symbol={symbol} company={company} />
    </div>
  );
}
