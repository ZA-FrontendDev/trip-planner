import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { getConvexServerClient } from "@/lib/convex-server";

export const ADMIN_SESSION_COOKIE = "tripplanner_admin_session";
export const getAdminSession = cache(async () => {
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  try {
    const account = await getConvexServerClient().query(api.adminAuth.me, {
      sessionToken: token,
    });
    return { token, account };
  } catch {
    return null;
  }
});
export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login?error=Please sign in to continue.");
  return session;
}
export async function requireSuperAdminPage() {
  const session = await requireAdminSession();
  if (session.account.role !== "superadmin") redirect("/admin/workspace");
  return session;
}
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return (
    (!origin || origin === new URL(request.url).origin) &&
    request.headers.get("sec-fetch-site") !== "cross-site"
  );
}
