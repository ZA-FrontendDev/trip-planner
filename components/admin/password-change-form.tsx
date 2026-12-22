"use client";
import { useState } from "react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAdminSession } from "./admin-session-provider";
import { authMessage } from "./accounts-manager";
import { Button } from "@/components/ui/button";
export function PasswordChangeForm() {
  const { sessionToken } = useAdminSession();
  const change = useAction(api.authActions.changePassword);
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <form
      className="max-w-lg space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setMessage("");
        if (newPassword !== confirm) {
          setMessage("New passwords do not match.");
          return;
        }
        setBusy(true);
        try {
          await change({ sessionToken, currentPassword, newPassword });
          location.assign(
            "/admin/login?error=Password updated. Sign in with your new password.",
          );
        } catch (e) {
          setMessage(authMessage(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="text-sm text-muted-foreground">
        Changing your password signs out all your sessions.
      </p>
      <label className="block space-y-2 text-sm">
        Current password
        <input
          className="input-base"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          value={currentPassword}
          onChange={(e) => setCurrent(e.target.value)}
        />
      </label>
      <label className="block space-y-2 text-sm">
        New password
        <input
          className="input-base"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={128}
          placeholder="At least 12 characters"
          value={newPassword}
          onChange={(e) => setNew(e.target.value)}
        />
      </label>
      <label className="block space-y-2 text-sm">
        Confirm new password
        <input
          className="input-base"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={128}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </label>
      {message && (
        <p role="alert" className="text-sm text-rose-700">
          {message}
        </p>
      )}
      <Button disabled={busy}>{busy ? "Updating…" : "Change password"}</Button>
    </form>
  );
}
