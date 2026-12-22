import { NextResponse } from "next/server";
import { getAdminSession, isSameOrigin } from "@/lib/admin-session";
export async function GET(request: Request) {
  if (!isSameOrigin(request))
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const session = await getAdminSession();
  if (!session)
    return NextResponse.json(
      { error: "Sign in required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  // Bearer credential is held only in memory by the Convex client, never in localStorage.
  return NextResponse.json(
    { sessionToken: session.token, account: session.account },
    { headers: { "Cache-Control": "no-store", Vary: "Cookie" } },
  );
}
