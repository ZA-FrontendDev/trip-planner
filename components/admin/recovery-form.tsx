"use client";
import { useEffect, useRef, useState } from "react";
import { useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authMessage } from "./accounts-manager";
export function RecoveryForm({ reset = false }: { reset?: boolean }) {
  const request = useMutation(api.adminAuth.requestRecovery);
  const finish = useAction(api.authActions.finishRecovery);
  const token = useRef("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  useEffect(() => {
    if (reset) {
      const fragment = location.hash.slice(1);
      if (fragment) token.current = fragment;
      history.replaceState(null, "", location.pathname);
    }
  }, [reset]);
  return (
    <form
      className="admin-login-form space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setMessage("");
        setBusy(true);
        try {
          if (reset) {
            if (password !== confirm)
              throw new Error("New passwords do not match.");
            await finish({ token: token.current, newPassword: password });
            setSuccess(true);
            setMessage("Password updated. Sign in with your new password.");
          } else {
            await request({ username });
            setSuccess(true);
            setMessage(
              "If the account is eligible, a recovery request is now with the Super Admin. Contact them to receive your reset link.",
            );
          }
        } catch (e) {
          setMessage(
            e instanceof Error && e.message === "New passwords do not match."
              ? e.message
              : authMessage(e),
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      {!success && (
        <>
          {reset ? (
            <>
              <label className="block space-y-2 text-sm">
                New password
                <input
                  type="password"
                  className="input-base"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <label className="block space-y-2 text-sm">
                Confirm password
                <input
                  type="password"
                  className="input-base"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={128}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </label>
            </>
          ) : (
            <label className="block space-y-2 text-sm">
              Username
              <input
                className="input-base"
                autoComplete="username"
                required
                maxLength={64}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </label>
          )}
          <button className="admin-login-submit" disabled={busy}>
            {busy
              ? "Please wait…"
              : reset
                ? "Set new password"
                : "Request recovery"}
          </button>
        </>
      )}
      {message && (
        <p role={success ? "status" : "alert"} className="text-sm leading-7">
          {message}
        </p>
      )}
      <a className="admin-login-back" href="/admin/login">
        Back to sign in
      </a>
    </form>
  );
}
