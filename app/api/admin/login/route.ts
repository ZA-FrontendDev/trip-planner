import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { api } from "@/convex/_generated/api";
import { ADMIN_SESSION_COOKIE, isSameOrigin } from "@/lib/admin-session";
import { getConvexServerClient } from "@/lib/convex-server";

export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return NextResponse.json(
      { error: "Request not allowed." },
      { status: 403 },
    );
  try {
    const { username, password } = await request.json();
    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      username.length > 64 ||
      password.length > 128
    )
      return NextResponse.json(
        { error: "Enter a valid username and password." },
        { status: 400 },
      );
    const login = await getConvexServerClient().action(api.authActions.login, {
      username,
      password,
    });
    if (!login)
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 },
      );
    (await cookies()).set(ADMIN_SESSION_COOKIE, login.sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 12 * 60 * 60,
    });
    return NextResponse.json(
      {
        success: true,
        redirect:
          login.account.role === "superadmin" ? "/admin" : "/admin/workspace",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Sign-in could not be completed. Please try again later; repeated attempts are temporarily limited.",
      },
      { status: 400 },
    );
  }
}
