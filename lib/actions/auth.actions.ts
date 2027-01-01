"use server";

import { headers } from "next/headers";
import { auth } from "../better-auth/auth";
import { inngest } from "../inngest/client";

export const signUpWithEmail = async ({
  email,
  password,
  fullName,
  country,
  investmentGoals,
  riskTolerance,
  preferredIndustry,
}: SignUpFormData) => {
  let response;
  try {
    response = await auth.api.signUpEmail({
      body: { email, password, name: fullName },
    });
  } catch (e) {
    console.log("Sign up failed", e);
    return {
      success: false,
      error: "Sign up failed. Please try again.",
    };
  }

  if (response) {
    try {
      await inngest.send({
        name: "app/user-created",
        data: {
          email,
          name: fullName,
          country,
          investmentGoals,
          riskTolerance,
          preferredIndustry,
        },
      });
    } catch (e) {
      console.error("Sign-up event delivery failed", e);
      return {
        success: false,
        accountCreated: true,
        code: "event-delivery-failed",
        error:
          "Account created successfully, but personalized setup could not be completed. Please sign in.",
      };
    }
  }

  return { success: true, data: response };
};

export const signOut = async () => {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch (e) {
    console.log("Sign out failed", e);
    return {
      success: false,
      error: "Sign out failed.",
    };
  }
};

export const signInWithEmail = async ({ email, password }: SignInFormData) => {
  try {
    const response = await auth.api.signInEmail({
      body: { email, password },
    });

    return { success: true, data: response };
  } catch (e) {
    console.log("Sign in failed", e);
    return {
      success: false,
      error: "Sign in failed. Please try again.",
    };
  }
};
