import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { api } from "@/convex/_generated/api";
import { ADMIN_SESSION_COOKIE, isSameOrigin } from "@/lib/admin-session";
import { getConvexServerClient } from "@/lib/convex-server";
export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    try {
      await getConvexServerClient().mutation(api.adminAuth.logout, {
        sessionToken: token,
      });
    } catch {
      return NextResponse.json(
        { error: "Could not revoke the session. Please retry." },
        { status: 503 },
      );
    }
  }
  jar.delete(ADMIN_SESSION_COOKIE);
  return NextResponse.json({ success: true });
}
