import { RecoveryForm } from "@/components/admin/recovery-form";
export const metadata = {
  title: "Account recovery | PakTrips",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <main className="admin-theme flex min-h-svh items-center justify-center p-6">
      <section className="w-full max-w-md rounded-xl border bg-card p-7 sm:p-10">
        <h1 className="mb-4 text-2xl font-semibold">Recover your account</h1>
        <p className="mb-6 text-sm leading-7 text-muted-foreground">
          The Super Admin handles Driver and Hotel recovery requests. Owner
          recovery requires your deployment administrator.
        </p>
        <RecoveryForm reset={false} />
      </section>
    </main>
  );
}
