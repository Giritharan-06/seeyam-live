import { cookies } from "next/headers";
import crypto from "crypto";
import { promisify } from "node:util";
import { prisma } from "./db";

const deriveKey = promisify(crypto.scrypt);
export async function counselorPasswordHash(password: string, salt = crypto.randomBytes(16).toString("hex")) {
  const key = await deriveKey(password, salt, 64) as Buffer;
  return salt + ":" + key.toString("hex");
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "COUNSELOR";
  version?: string;
}

const marketing = process.env.SEEYAM_PORTAL === "marketing";
const SESSION_COOKIE_NAME = marketing ? "seeyam_marketing_session" : "seeyam_admin_session";
const SESSION_SECRET = (marketing ? process.env.MARKETING_SESSION_SECRET : process.env.SESSION_SECRET) || "";
const adminPassword = (marketing ? process.env.MARKETING_ADMIN_PASSWORD : process.env.ADMIN_PASSWORD) || "";
const configuredHash = marketing ? process.env.MARKETING_ADMIN_PASSWORD_HASH : process.env.ADMIN_PASSWORD_HASH;
const validHash = /^[0-9a-f]{32}:[0-9a-f]{128}$/;
const adminEmail = marketing ? process.env.MARKETING_ADMIN_EMAIL : process.env.ADMIN_EMAIL;
const PRIMARY_ADMIN_ID = marketing ? "marketing-admin" : "usr-admin-1";
const PRIMARY_ADMIN_NAME = "SEEYAM";
const OWNER_ID = "marketing-owner";
export type PortalRole = "SUPER_ADMIN" | "MARKETING_ADMIN" | "CLIENT_ADMIN" | "STAFF";
export function portalRole(user: SessionUser): PortalRole {
  if (user.role === "COUNSELOR") return "STAFF";
  if (marketing) return user.id === OWNER_ID ? "SUPER_ADMIN" : "MARKETING_ADMIN";
  return "CLIENT_ADMIN";
}
const passwordHashFormatValid = configuredHash ? validHash.test(configuredHash) : null;
const fallbackPasswordLengthValid = adminPassword.length >= 12;
export const adminAuthConfiguration = Object.freeze({
  portal: marketing ? "marketing" : process.env.SEEYAM_PORTAL === "admin" ? "admin" : "unconfigured",
  portalAllowed: process.env.SEEYAM_PORTAL === "admin" || process.env.SEEYAM_PORTAL === "marketing",
  sessionSecretLengthValid: SESSION_SECRET.length >= 32,
  passwordHashConfigured: Boolean(configuredHash),
  passwordHashFormatValid,
  fallbackPasswordLengthValid,
  adminEmailConfigured: !marketing || Boolean(adminEmail?.trim()),
});
export const hasSecureAdminConfiguration = Boolean(
  adminAuthConfiguration.portalAllowed &&
  adminAuthConfiguration.sessionSecretLengthValid &&
  (configuredHash ? passwordHashFormatValid : fallbackPasswordLengthValid) &&
  adminAuthConfiguration.adminEmailConfigured
);

// Environment-managed staff accounts.
const DEFAULT_USERS: Array<SessionUser & { passwordHash: string }> = [
  {
    id: PRIMARY_ADMIN_ID,
    email: adminEmail?.trim() || "admin@seeyam.com",
    name: PRIMARY_ADMIN_NAME,
    role: "ADMIN",
    passwordHash: configuredHash || bootstrapHash(adminPassword),
  },
  {
    id: "usr-counselor-1",
    email: "counselor@seeyam.com",
    name: "Priya Sharma (Senior Counselor)",
    role: "COUNSELOR",
    passwordHash: bootstrapHash(process.env.COUNSELOR_PASSWORD || ""),
  },
];

function bootstrapHash(password: string): string {
  if (!password) return "";
  const salt = crypto.randomBytes(16).toString("hex");
  return salt + ":" + crypto.scryptSync(password, salt, 64).toString("hex");
}

export function signToken(payload: SessionUser, maxAgeSeconds: number = 86400 * 7): string {
  if (!hasSecureAdminConfiguration) throw new Error("Staff sign-in is not configured.");
  const expiresAt = Date.now() + maxAgeSeconds * 1000;
  const data = JSON.stringify({ ...payload, audience: marketing ? "marketing" : "admin", exp: expiresAt });
  const base64Data = Buffer.from(data).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(base64Data)
    .digest("base64url");
  return `${base64Data}.${signature}`;
}

export function verifyToken(token: string): SessionUser | null {
  try {
    if (!hasSecureAdminConfiguration) return null;
    const [base64Data, signature] = token.split(".");
    if (!base64Data || !signature) return null;

    const expectedSignature = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(base64Data)
      .digest("base64url");

    const received = Buffer.from(signature);
    const expected = Buffer.from(expectedSignature);
    if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) return null;

    const jsonString = Buffer.from(base64Data, "base64url").toString("utf-8");
    const payload = JSON.parse(jsonString);

    if ((payload.audience ?? "admin") !== (marketing ? "marketing" : "admin") ||
      !Number.isFinite(payload.exp) || Date.now() >= payload.exp ||
      !["ADMIN", "COUNSELOR"].includes(payload.role)) {
      return null; // Expired
    }

    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      version: payload.version,
    };
  } catch {
    return null;
  }
}

export async function createSession(user: SessionUser, rememberMe: boolean = true) {
  const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 12; // 30 days or 12 hours
  const token = signToken(user, maxAge);
  
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge,
    path: "/",
  });
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const user = verifyToken(token);
    if (user?.id === OWNER_ID && (!marketing || !process.env.MARKETING_OWNER_PASSWORD_HASH ||
      process.env.MARKETING_OWNER_EMAIL?.trim().toLowerCase() !== user.email)) return null;
    if (user?.role === "ADMIN" && user.id === PRIMARY_ADMIN_ID) {
      return { ...user, name: PRIMARY_ADMIN_NAME };
    }
    if (user?.role === "COUNSELOR" && user.id !== "usr-counselor-1") {
      const current = await prisma.user.findUnique({ where: { id: user.id } });
      if (!current?.active || current.role !== "COUNSELOR" || current.updatedAt.toISOString() !== user.version) return null;
    }
    if (marketing && user?.id !== PRIMARY_ADMIN_ID && user?.id !== OWNER_ID) return null;
    return user;
  } catch {
    return null;
  }
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function authenticateUser(email: string, password: string): Promise<SessionUser | null> {
  if (!hasSecureAdminConfiguration) return null;
  const normalizedEmail = email.trim().toLowerCase();
  if (marketing && process.env.MARKETING_OWNER_EMAIL?.trim().toLowerCase() === normalizedEmail) {
    const stored = process.env.MARKETING_OWNER_PASSWORD_HASH;
    if (!stored || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored) || password.length > 256) return null;
    const candidate = await counselorPasswordHash(password, stored.split(":")[0]);
    if (!crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(stored))) return null;
    return { id: OWNER_ID, email: normalizedEmail, name: "SEEYAM Owner", role: "ADMIN" };
  }
  if (password.length > 256) return null;

  const found = DEFAULT_USERS.find(
    (u) => (u.role === "ADMIN" || (!marketing && Boolean(process.env.COUNSELOR_PASSWORD))) &&
      u.email.toLowerCase() === normalizedEmail
  );

  if (found) {
    if (!validHash.test(found.passwordHash)) return null;
    const computed = await counselorPasswordHash(password, found.passwordHash.split(":")[0]);
    if (!crypto.timingSafeEqual(Buffer.from(found.passwordHash), Buffer.from(computed))) return null;
  }

  if (!found) {
    if (marketing || !prisma || password.length > 256) return null;
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user?.active || user.role !== "COUNSELOR" || !/^[0-9a-f]{32}:[0-9a-f]{128}$/.test(user.passwordHash)) return null;
    const computed = await counselorPasswordHash(password, user.passwordHash.split(":")[0]);
    if (!crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(user.passwordHash))) return null;
    return { id: user.id, email: user.email, name: user.name, role: user.role, version: user.updatedAt.toISOString() };
  }

  return {
    id: found.id,
    email: found.email,
    name: found.name,
    role: found.role,
  };
}
