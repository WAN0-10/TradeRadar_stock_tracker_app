"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteAlert, getUserAlerts, toggleAlert } from "@/lib/actions/alert.actions";
import { Bell, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AlertsList() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const loadAlerts = useCallback(async () => {
    try {
      const data = await getUserAlerts();
      setAlerts(data as Alert[]);
    } catch {
      setAlerts([]);
    }
  }, []);

  useEffect(() => {
    void getUserAlerts()
      .then((data) => setAlerts(data as Alert[]))
      .catch(() => setAlerts([]));
    window.addEventListener("alerts-updated", loadAlerts);
    return () => window.removeEventListener("alerts-updated", loadAlerts);
  }, [loadAlerts]);
  const remove = async (id: string) => {
    await deleteAlert(id);
    setAlerts((items) => items.filter((item) => item.id !== id));
    toast.success("Alert deleted");
  };
  const toggle = async (id: string, enabled: boolean) => {
    await toggleAlert(id, enabled);
    setAlerts((items) => items.map((item) => item.id === id ? { ...item, enabled } : item));
  };
  return (
    <div className="alert-list">
      {alerts.length === 0 ? <p className="alert-empty">No active alerts</p> : alerts.map((alert) => (
        <div key={alert.id} className="alert-item">
          <div className="alert-name">{alert.alertName}</div>
          <div className="alert-details">
            <span className="alert-company">{alert.company} ({alert.symbol})</span>
            <span className="alert-price">${alert.threshold.toFixed(2)}</span>
          </div>
          <div className="alert-actions">
            <button onClick={() => toggle(alert.id, !alert.enabled)} className="alert-update-btn">
              <Bell className="h-4 w-4" /> {alert.enabled ? "Enabled" : "Disabled"}
            </button>
            <button onClick={() => remove(alert.id)} className="alert-delete-btn" aria-label="Delete alert">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
