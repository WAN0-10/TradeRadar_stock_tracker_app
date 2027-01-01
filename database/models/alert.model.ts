import mongoose, { type Document, Schema } from "mongoose";

export interface AlertItem extends Document {
  userId: string;
  symbol: string;
  company: string;
  alertName: string;
  alertType: "upper" | "lower";
  threshold: number;
  frequency: "once" | "daily";
  enabled: boolean;
  lastTriggeredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const alertSchema = new Schema<AlertItem>(
  {
    userId: { type: String, required: true, index: true },
    symbol: { type: String, required: true, trim: true, uppercase: true },
    company: { type: String, required: true, trim: true },
    alertName: { type: String, required: true, trim: true },
    alertType: {
      type: String,
      enum: ["upper", "lower"],
      required: true,
    },
    threshold: { type: Number, required: true, min: 0 },
    frequency: {
      type: String,
      enum: ["once", "daily"],
      default: "once",
    },
    enabled: { type: Boolean, default: true },
    lastTriggeredAt: { type: Date },
  },
  { timestamps: true },
);

alertSchema.index({ userId: 1, symbol: 1, alertName: 1 });

export const Alert =
  (mongoose.models?.Alert as mongoose.Model<AlertItem>) ||
  mongoose.model<AlertItem>("Alert", alertSchema);
