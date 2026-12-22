"use client";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function BootstrapData({
  compact = false,
  silent = false,
}: {
  compact?: boolean;
  silent?: boolean;
}) {
  const status = useQuery(api.site.getBootstrapStatus);
  if (silent || status === undefined || status.packageCount > 0) return null;
  return (
    <div className={compact ? "rounded-xl border p-4" : "card-surface p-5"}>
      <p className="text-sm text-muted-foreground">
        No packages have been published yet. Check back soon.
      </p>
    </div>
  );
}
