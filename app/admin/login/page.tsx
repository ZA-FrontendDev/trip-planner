import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  Map,
  MountainSnow,
  Route,
  ShieldCheck,
} from "lucide-react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { AppLogo } from "@/components/shared/app-logo";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="admin-theme admin-login">
      <section className="admin-login-story">
        <AppLogo
          href="/"
          className="admin-login-logo w-fit"
          imageClassName="h-10 w-auto"
          priority
        />
        <div>
          <p className="admin-kicker">Behind every great adventure</p>
          <h1>
            A little planning.
            <br />
            <span>Extraordinary journeys.</span>
          </h1>
          <p>
            Your space to create thoughtful routes, prepare the details, and
            help travelers discover the North.
          </p>
          <div className="admin-login-features">
            <span>
              <Map size={15} />
              Curated routes
            </span>
            <span>
              <Route size={15} />
              Connected details
            </span>
            <span>
              <MountainSnow size={15} />
              Great escapes
            </span>
          </div>
        </div>
        <div className="admin-login-caption">
          <Compass size={15} />
          The PakTrips operations workspace
        </div>
      </section>
      <section className="admin-login-panel">
        <div className="admin-login-form-wrap">
          <div className="admin-login-icon">
            <ShieldCheck size={23} strokeWidth={1.6} />
          </div>
          <h2>Welcome back.</h2>
          <p>
            Sign in to manage your trips, bookings, and all the details in
            between.
          </p>
          <AdminLoginForm initialError={params.error} />
          <Link href="/" className="admin-login-back">
            <ArrowLeft size={14} />
            Back to the website
          </Link>
        </div>
      </section>
    </main>
  );
}
