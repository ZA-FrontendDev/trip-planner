"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, User2 } from "lucide-react";

export function AdminLoginForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <form
      className="admin-login-form space-y-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setIsSubmitting(true);

        try {
          const response = await fetch("/api/admin/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, password }),
          });

          const result = (await response.json()) as {
            success: boolean;
            error?: string;
            redirect?: string;
          };

          if (!response.ok || !result.success) {
            setError(result.error ?? "Login failed.");
            return;
          }

          router.push(
            result.redirect === "/admin/workspace"
              ? "/admin/workspace"
              : "/admin",
          );
          router.refresh();
        } catch {
          setError("Unable to sign in right now. Please try again.");
        } finally {
          setIsSubmitting(false);
        }
      }}
    >
      <div className="grid gap-5">
        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-900">
            Admin username
          </span>
          <div className="relative">
            <User2 className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-13 w-full rounded-[20px] border border-slate-200 bg-white/90 pl-11 pr-4 text-sm text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] outline-none transition focus:border-primary"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </div>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-900">Password</span>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-13 w-full rounded-[20px] border border-slate-200 bg-white/90 pl-11 pr-4 text-sm text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] outline-none transition focus:border-primary"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="admin-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        className="admin-login-submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Signing in..." : "Sign in to your workspace"}
        <ArrowRight className="size-4" />
      </button>
      <a
        href="/admin/forgot-password"
        className="block text-center text-sm text-primary underline"
      >
        Forgot your password?
      </a>
    </form>
  );
}
