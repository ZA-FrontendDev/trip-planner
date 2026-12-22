"use client";
import { useState } from "react";
import { useAction } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  useQuery,
  useMutation,
  useAdminSession,
} from "./admin-session-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function authMessage(error: unknown) {
  return error instanceof ConvexError && typeof error.data === "string"
    ? error.data
    : "The request could not be completed. Please try again.";
}
const blank = {
  name: "",
  username: "",
  email: "",
  role: "driver" as "driver" | "hotel",
  hotelId: "",
  password: "",
  isActive: true,
};
export function AccountsManager() {
  const { sessionToken } = useAdminSession();
  const accounts = useQuery(api.accounts.list);
  const hotels = useQuery(api.hotels.listAdmin);
  const requests = useQuery(api.accounts.recoveryRequests);
  const create = useAction(api.authActions.createAccount);
  const update = useMutation(api.accounts.update);
  const issueRecovery = useAction(api.authActions.issueRecovery);
  const dismiss = useMutation(api.accounts.dismissRecovery);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<Id<"admins"> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resetLink, setResetLink] = useState("");
  async function resetLinkFor(adminId: Id<"admins">) {
    setBusy(true);
    setError("");
    setResetLink("");
    try {
      const token = await issueRecovery({ sessionToken, adminId });
      setResetLink(location.origin + "/admin/reset-password#" + token);
    } catch (e) {
      setError(authMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <div>
        <p className="admin-kicker">Super Admin controls</p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Accounts & access
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Manage Driver and Hotel accounts. Your Super Admin account is
          preserved.
        </p>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          {notice}
        </p>
      )}
      {resetLink && (
        <Card>
          <CardHeader>
            <CardTitle>One-time password reset link</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-muted-foreground">
              Share this privately with the account holder. It expires in 30
              minutes and can be used once.
            </p>
            <input
              readOnly
              aria-label="Password reset link"
              className="input-base"
              value={resetLink}
              onFocus={(e) => e.target.select()}
            />
            <div className="mt-3 flex gap-3">
              <Button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(resetLink);
                    setNotice("Reset link copied.");
                  } catch {
                    setNotice("Select and copy the link above.");
                  }
                }}
              >
                Copy link
              </Button>
              <Button variant="outline" onClick={() => setResetLink("")}>
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>
            {editing ? "Edit account" : "Create an account"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-5 md:grid-cols-2"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              setNotice("");
              setResetLink("");
              try {
                const fields = {
                  name: form.name,
                  email: form.email,
                  role: form.role,
                  hotelId:
                    form.role === "hotel"
                      ? (form.hotelId as Id<"hotels">)
                      : undefined,
                };
                if (editing)
                  await update({
                    ...fields,
                    adminId: editing,
                    isActive: form.isActive,
                  });
                else
                  await create({
                    ...fields,
                    sessionToken,
                    username: form.username,
                    password: form.password,
                  });
                setNotice(
                  editing
                    ? "Account updated. Previous sessions have been revoked."
                    : "Account created. Share its username and initial password privately.",
                );
                setForm(blank);
                setEditing(null);
              } catch (e) {
                setError(authMessage(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            <label className="space-y-2 text-sm">
              Full name
              <input
                className="input-base"
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="space-y-2 text-sm">
              Email
              <input
                className="input-base"
                type="email"
                required
                maxLength={254}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label className="space-y-2 text-sm">
              Username
              <input
                className="input-base"
                required
                minLength={3}
                maxLength={40}
                pattern="[a-zA-Z0-9][a-zA-Z0-9._-]{2,39}"
                disabled={!!editing}
                autoComplete="off"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
            </label>
            <label className="space-y-2 text-sm">
              Role
              <select
                className="select-base"
                value={form.role}
                onChange={(e) =>
                  setForm({
                    ...form,
                    role: e.target.value as "driver" | "hotel",
                    hotelId: "",
                  })
                }
              >
                <option value="driver">Driver</option>
                <option value="hotel">Hotel</option>
              </select>
            </label>
            {form.role === "hotel" && (
              <label className="space-y-2 text-sm">
                Assigned hotel
                <select
                  required
                  className="select-base"
                  value={form.hotelId}
                  onChange={(e) =>
                    setForm({ ...form, hotelId: e.target.value })
                  }
                >
                  <option value="">Select a hotel</option>
                  {hotels?.map((h) => (
                    <option value={h._id} key={h._id}>
                      {h.name} · {h.location}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {!editing && (
              <label className="space-y-2 text-sm">
                Initial password
                <input
                  className="input-base"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={128}
                  placeholder="At least 12 characters"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </label>
            )}
            {editing && (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                />
                Account active
              </label>
            )}
            <div className="flex gap-3 md:col-span-2">
              <Button disabled={busy} type="submit">
                {busy ? "Saving…" : editing ? "Save changes" : "Create account"}
              </Button>
              {editing && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditing(null);
                    setForm(blank);
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts?.map((account) => (
                <TableRow key={account._id}>
                  <TableCell>{account.name}</TableCell>
                  <TableCell>{account.username}</TableCell>
                  <TableCell>
                    {account.role === "superadmin"
                      ? "Super Admin"
                      : account.role === "editor"
                        ? "Legacy account (disabled access)"
                        : account.role}
                  </TableCell>
                  <TableCell>
                    {account.isActive ? "Active" : "Inactive"}
                  </TableCell>
                  <TableCell>
                    {account.role === "superadmin" ? (
                      <span className="text-xs text-muted-foreground">
                        Owner · use Password & security
                      </span>
                    ) : (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => {
                            setEditing(account._id);
                            setForm({
                              name: account.name,
                              username: account.username ?? "",
                              email: account.email,
                              role:
                                account.role === "hotel" ? "hotel" : "driver",
                              hotelId: account.hotelId ?? "",
                              isActive: account.isActive,
                              password: "",
                            });
                            setNotice("");
                            setError("");
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={
                            busy ||
                            !account.isActive ||
                            account.role === "editor"
                          }
                          onClick={() => resetLinkFor(account._id)}
                        >
                          Reset password
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Password recovery requests</CardTitle>
        </CardHeader>
        <CardContent>
          {requests?.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No pending requests.
            </p>
          ) : (
            requests?.map((request) => (
              <div
                className="flex flex-wrap items-center justify-between gap-4 border-b py-4"
                key={request._id}
              >
                <div>
                  <strong>
                    {request.account?.name ?? "Account unavailable"}
                  </strong>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {request.account?.username} ·{" "}
                    {new Date(request.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    disabled={
                      busy ||
                      !request.account?.isActive ||
                      request.account?.role === "editor"
                    }
                    onClick={() => resetLinkFor(request.adminId)}
                  >
                    Generate reset link
                  </Button>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={async () => {
                      try {
                        await dismiss({ requestId: request._id });
                      } catch (e) {
                        setError(authMessage(e));
                      }
                    }}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
