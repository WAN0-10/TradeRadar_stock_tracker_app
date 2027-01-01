"use server";

import { Alert } from "@/database/models/alert.model";
import { auth } from "@/lib/better-auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

type AlertInput = {
  symbol: string;
  company: string;
  alertName: string;
  alertType: "upper" | "lower";
  threshold: number;
  frequency?: "once" | "daily";
};

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in");
  return session.user.id;
}

export async function createAlert(input: AlertInput) {
  const userId = await getUserId();
  const symbol = input.symbol.trim().toUpperCase();
  const threshold = Number(input.threshold);
  if (!symbol || !input.company.trim() || !input.alertName.trim()) {
    throw new Error("Alert name, company, and symbol are required");
  }
  if (!Number.isFinite(threshold) || threshold < 0) {
    throw new Error("Threshold must be a valid positive number");
  }
  const alert = await Alert.create({
    ...input,
    userId,
    symbol,
    threshold,
    frequency: input.frequency ?? "once",
  });
  revalidatePath("/watchlist");
  return JSON.parse(JSON.stringify(alert));
}

export async function getUserAlerts() {
  const userId = await getUserId();
  const alerts = await Alert.find({ userId, enabled: true })
    .sort({ createdAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(alerts)).map(
    (alert: Record<string, unknown>) => ({
      ...alert,
      id: String(alert._id),
    }),
  );
}

export async function deleteAlert(id: string) {
  const userId = await getUserId();
  await Alert.deleteOne({ _id: id, userId });
  revalidatePath("/watchlist");
  return { success: true };
}

export async function toggleAlert(id: string, enabled: boolean) {
  const userId = await getUserId();
  await Alert.updateOne({ _id: id, userId }, { $set: { enabled } });
  revalidatePath("/watchlist");
  return { success: true };
}
