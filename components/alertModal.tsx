"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createAlert } from "@/lib/actions/alert.actions";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  symbol: string;
  company: string;
};

export default function AlertModal({
  open,
  onOpenChange,
  symbol,
  company,
}: Props) {
  const [alertName, setAlertName] = useState(`${company} price alert`);
  const [alertType, setAlertType] = useState<"upper" | "lower">("upper");
  const [threshold, setThreshold] = useState("");
  const [frequency, setFrequency] = useState<"once" | "daily">("once");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!alertName.trim() || !threshold.trim()) {
      toast.error("Add an alert name and threshold");
      return;
    }
    setSaving(true);
    try {
      await createAlert({
        symbol,
        company,
        alertName: alertName.trim(),
        alertType,
        threshold: Number(threshold),
        frequency,
      });
      window.dispatchEvent(new Event("alerts-updated"));
      toast.success("Price alert created");
      onOpenChange(false);
      setThreshold("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create alert");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="alert-dialog">
        <DialogTitle className="alert-title">Price Alert</DialogTitle>
        <div className="space-y-4">
          <label className="form-label">Alert Name</label>
          <Input value={alertName} onChange={(e) => setAlertName(e.target.value)} className="form-input" />
          <label className="form-label">Stock identifier</label>
          <Input value={`${company} (${symbol})`} readOnly className="form-input" />
          <label className="form-label">Alert type</label>
          <select value={alertType} onChange={(e) => setAlertType(e.target.value as "upper" | "lower")} className="form-input w-full">
            <option value="upper">Price</option>
            <option value="lower">Price below</option>
          </select>
          <label className="form-label">Condition</label>
          <select value={alertType} onChange={(e) => setAlertType(e.target.value as "upper" | "lower")} className="form-input w-full">
            <option value="upper">Greater than (&gt;)</option>
            <option value="lower">Less than (&lt;)</option>
          </select>
          <label className="form-label">Threshold value</label>
          <Input type="number" min="0" step="0.01" value={threshold} onChange={(e) => setThreshold(e.target.value)} placeholder="$ eg: 140" className="form-input" />
          <label className="form-label">Frequency</label>
          <select value={frequency} onChange={(e) => setFrequency(e.target.value as "once" | "daily")} className="form-input w-full">
            <option value="once">Once per day</option>
            <option value="daily">Every time</option>
          </select>
          <Button onClick={submit} disabled={saving} className="yellow-btn w-full">
            {saving ? "Creating..." : "Create Alert"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
