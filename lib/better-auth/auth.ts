/* eslint-disable @typescript-eslint/no-explicit-any */
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { connectToDatabase } from "@/database/mongoose";
import { nextCookies } from "better-auth/next-js";

type BetterAuthInstance = ReturnType<typeof betterAuth<any>>;

let authInstance: BetterAuthInstance | null = null;

export const getAuth = async () => {
  if (authInstance) return authInstance;

  const mongoose = await connectToDatabase();
  const db = mongoose.connection.db;

  if (!db) throw new Error("MongoDB connection not found");

  authInstance = betterAuth({
    database: mongodbAdapter(db as any),
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.BETTER_AUTH_URL!,
    emailAndPassword: {
      enabled: true,
      disableSignUp: false,
      requireEmailVerification: false,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
    },
    plugins: [nextCookies()],
  });

  return authInstance;
};

type LazyTarget = {
  [key: string]: unknown;
};

const lazyProxy = (getTarget: () => Promise<LazyTarget>): LazyTarget =>
  new Proxy(function () {} as unknown as LazyTarget, {
    get(_target, prop) {
      if (prop === "then") return undefined;
      return lazyProxy(async () => {
        const target = await getTarget();
        return target[prop as keyof LazyTarget] as LazyTarget;
      });
    },
    apply: async (_target, _thisArg, args) => {
      const target = await getTarget();
      if (
        process.env.NEXT_PHASE === "phase-production-build" &&
        !process.env.MONGODB_URI &&
        typeof target === "function"
      ) {
        return null;
      }
      return Reflect.apply(
        target as unknown as (...args: unknown[]) => unknown,
        undefined,
        args,
      );
    },
  });

export const auth = lazyProxy(async () => {
  const instance = await getAuth();
  return instance as unknown as LazyTarget;
}) as BetterAuthInstance;
