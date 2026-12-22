import { PasswordChangeForm } from "@/components/admin/password-change-form";
export default function Page() {
  return (
    <div className="card-surface p-6 sm:p-8">
      <h1 className="mb-6 text-2xl font-semibold">Password & security</h1>
      <PasswordChangeForm />
    </div>
  );
}
