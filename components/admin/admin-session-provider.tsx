"use client";
import {
  Component,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  useMutation as convexMutation,
  useQuery as convexQuery,
} from "convex/react";
import type {
  FunctionArgs,
  FunctionReference,
  FunctionReturnType,
} from "convex/server";
import type { Role } from "@/convex/lib/access";
import { api } from "@/convex/_generated/api";

type Account = {
  _id: string;
  name: string;
  role: Role;
  username?: string;
  email: string;
  hotelId?: string;
  isActive: boolean;
};
const Context = createContext<{
  sessionToken: string;
  account: Account;
} | null>(null);
export function useAdminSession() {
  const value = useContext(Context);
  if (!value) throw new Error("Sign in is required.");
  return value;
}
class SessionBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="card-surface p-8">
        <h1 className="text-xl font-semibold">Your session needs attention.</h1>
        <p className="my-4">
          Your access may have changed or the request could not be completed.
        </p>
        <a className="text-primary underline" href="/admin/login">
          Sign in again
        </a>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<{
    sessionToken: string;
    account: Account;
  } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Sign in required");
        const value = await response.json();
        if (active) setSession(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  if (failed)
    return (
      <div className="p-8">
        <a href="/admin/login" className="text-primary underline">
          Sign in again to continue
        </a>
      </div>
    );
  if (!session)
    return (
      <div className="p-8 text-sm text-muted-foreground" role="status">
        Loading your workspace…
      </div>
    );
  return (
    <SessionBoundary>
      <ActiveSession sessionToken={session.sessionToken}>
        {children}
      </ActiveSession>
    </SessionBoundary>
  );
}
function ActiveSession({
  sessionToken,
  children,
}: {
  sessionToken: string;
  children: ReactNode;
}) {
  const account = convexQuery(api.adminAuth.me, { sessionToken });
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (!account) return;
    const timer = window.setTimeout(
      () => setExpired(true),
      Math.max(0, account.expiresAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [account]);
  if (expired)
    return (
      <div className="p-8">
        <p className="mb-4">Your session has expired.</p>
        <a className="text-primary underline" href="/admin/login">
          Sign in again
        </a>
      </div>
    );
  if (!account)
    return (
      <p className="p-8" role="status">
        Verifying your access…
      </p>
    );
  return (
    <Context.Provider
      value={{
        sessionToken,
        account: { ...account, role: account.role as Role },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useQuery<Q extends FunctionReference<"query">>(
  reference: Q,
  args?: Omit<FunctionArgs<Q>, "sessionToken"> | "skip",
): FunctionReturnType<Q> | undefined {
  const { sessionToken } = useAdminSession();
  return convexQuery(
    reference as FunctionReference<"query">,
    args === "skip" ? "skip" : { ...args, sessionToken },
  );
}
export function useMutation<M extends FunctionReference<"mutation">>(
  reference: M,
) {
  const { sessionToken } = useAdminSession();
  const mutate = convexMutation(reference as FunctionReference<"mutation">);
  return useCallback(
    async (
      args: Omit<FunctionArgs<M>, "sessionToken">,
    ): Promise<FunctionReturnType<M>> => mutate({ ...args, sessionToken }),
    [mutate, sessionToken],
  );
}
