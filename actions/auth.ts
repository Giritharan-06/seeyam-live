"use server";

import { redirect } from "next/navigation";
import { loginSchema, LoginInput } from "@/lib/validations/auth-schema";
import { authenticateUser, createSession, destroySession, getSession, hasSecureAdminConfiguration, SessionUser } from "@/lib/auth";
import { allowedNetwork, allowedRequest, recordSecurityEvent } from "@/lib/security-events";

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: SessionUser;
  throttled?: boolean;
}

export async function loginAction(input: LoginInput): Promise<AuthResponse> {
  try {
    if (!hasSecureAdminConfiguration) {
      console.error("Staff sign-in configuration incomplete", {
        adminPassword: (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12 ? "valid length" : "missing or too short",
        sessionSecret: (process.env.SESSION_SECRET?.length ?? 0) >= 32 ? "valid length" : "missing or too short",
      });
      return {
        success: false,
        message: "Staff sign-in is unavailable. Ask your site administrator to check the deployment's sign-in settings.",
      };
    }

    const validated = loginSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        message: validated.error.issues[0]?.message || "Invalid input data",
      };
    }

    const { email, password, rememberMe } = validated.data;
    if (!await allowedNetwork("login-network", 100) || !await allowedRequest("login-account", email.toLowerCase(), 30)) {
      return { success: false, throttled: true, message: "Too many sign-in attempts. Try again in 15 minutes." };
    }
    const user = await authenticateUser(email, password);

    if (!user) {
      return {
        success: false,
        message: "Invalid email or password. Please check your credentials.",
      };
    }

    await createSession(user, rememberMe);
    await recordSecurityEvent("Signed in", user.id);

    return {
      success: true,
      message: `Welcome back, ${user.name}!`,
      user,
    };
  } catch {
    console.error("[security] sign-in failed to complete");
    return {
      success: false,
      message: "An unexpected error occurred during authentication. Please try again.",
    };
  }
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  return await getSession();
}
