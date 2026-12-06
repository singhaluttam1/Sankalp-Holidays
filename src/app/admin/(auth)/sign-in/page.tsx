import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "../../../../auth";
import { AdminAccessState } from "../../../../components/admin/admin-access-state";
import { AdminIcon } from "../../../../components/admin/admin-icon";
import {
  getCurrentAdmin,
  isAdminAuthenticationConfigured,
} from "../../../../lib/auth/current-admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

async function submitAdminSignIn(formData: FormData) {
  "use server";

  const email = formData.get("email");
  const password = formData.get("password");

  try {
    await signIn("credentials", {
      email: typeof email === "string" ? email : "",
      password: typeof password === "string" ? password : "",
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/admin/sign-in?error=credentials");
    }
    throw error;
  }
}

export default async function AdminSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!isAdminAuthenticationConfigured()) {
    return <AdminAccessState />;
  }

  let currentAdmin;
  try {
    currentAdmin = await getCurrentAdmin();
  } catch {
    return (
      <AdminAccessState
        message="Admin sign-in could not reach its data store. Try again later or contact the site administrator."
      />
    );
  }
  if (currentAdmin) {
    redirect("/admin");
  }

  const { error } = await searchParams;

  return (
    <main className="grid min-h-screen bg-[#f7f6f0] lg:grid-cols-2">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#183f35] text-white lg:block">
        <Image
          alt=""
          className="object-cover opacity-25"
          fill
          priority
          sizes="50vw"
          src="/images/kashmir.webp"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#002920]/90 via-[#183f35]/90 to-[#183f35]/70" />
        <div className="relative z-10 flex min-h-screen flex-col justify-between px-10 py-10 xl:px-16 xl:py-14">
          <div className="flex items-center gap-4">
            <span className="grid size-16 place-items-center rounded-xl bg-white p-2">
              <Image
                alt="Sankalp Holidays logo"
                className="h-full w-full object-contain"
                height={54}
                priority
                src="/icons/sankalp-holidays-logo.jpg"
                width={64}
              />
            </span>
            <span className="font-display text-2xl">Sankalp Holidays</span>
          </div>

          <div className="max-w-xl py-16">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2d1c6]">
              Operations Portal
            </p>
            <h1 className="mt-5 font-display text-5xl leading-[1.08] xl:text-6xl">
              Welcome to the work behind every journey.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-white/80 xl:text-lg">
              Manage travel content and follow up on customer enquiries from one secure workspace.
            </p>
          </div>

          <p className="border-t border-white/20 pt-5 font-display text-lg italic text-white/85">
            Your journey, our commitment.
          </p>
        </div>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 lg:hidden">
            <span className="grid size-12 place-items-center rounded-lg border border-[#d2d8d4] bg-white p-1.5">
              <Image
                alt="Sankalp Holidays logo"
                className="h-full w-full object-contain"
                height={42}
                src="/icons/sankalp-holidays-logo.jpg"
                width={50}
              />
            </span>
            <span className="font-display text-xl text-[#002920]">Sankalp Holidays</span>
          </div>
          <Link
            className="ml-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#546252] hover:text-[#183f35]"
            href="/"
          >
            <span aria-hidden="true">←</span>
            Return to public website
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-lg py-12">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#c7d0cb] bg-[#eff5f1] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#183f35]">
            <AdminIcon className="size-4" name="lock" />
            Sankalp Holidays Admin
          </div>
          <h2 className="mt-5 font-display text-5xl leading-tight text-[#171d1b]">Welcome back</h2>
          <p className="mt-3 text-sm leading-6 text-[#59635e] sm:text-base">
            Sign in to access the travel operations dashboard.
          </p>

          {error === "credentials" && (
            <p
              className="mt-6 rounded-lg border border-[#e7c9c4] bg-[#fff7f5] px-4 py-3 text-sm text-[#8a3024]"
              role="alert"
            >
              Email address or password was not recognized.
            </p>
          )}

          <form action={submitAdminSignIn} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#252b29]" htmlFor="email">
                Email address
              </label>
              <input
                autoComplete="username"
                className="min-h-14 w-full rounded-xl border border-[#c7d0cb] bg-white px-4 text-base text-[#171d1b] outline-none transition focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/15"
                id="email"
                maxLength={254}
                name="email"
                required
                type="email"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#252b29]" htmlFor="password">
                Password
              </label>
              <input
                autoComplete="current-password"
                className="min-h-14 w-full rounded-xl border border-[#c7d0cb] bg-white px-4 text-base text-[#171d1b] outline-none transition focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/15"
                id="password"
                maxLength={128}
                name="password"
                required
                type="password"
              />
            </div>
            <button
              className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#183f35] px-5 text-base font-semibold text-white transition-colors hover:bg-[#204f43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183f35]"
              type="submit"
            >
              Sign in to dashboard
              <AdminIcon className="size-5" name="arrow" />
            </button>
          </form>

          <div className="mt-7 rounded-xl border border-[#dedfd4] bg-[#f1f1e9] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <AdminIcon className="mt-0.5 size-5 shrink-0 text-[#183f35]" name="lock" />
              <div>
                <p className="text-sm font-semibold text-[#252b29]">Authorized personnel only</p>
                <p className="mt-1 text-sm leading-6 text-[#59635e]">
                  Access to this workspace is restricted to active Sankalp Holidays administrators.
                </p>
              </div>
            </div>
          </div>
        </div>

        <footer className="border-t border-[#dedfd4] py-5 text-center text-xs text-[#78817c] sm:text-left">
          Sankalp Holidays · Admin workspace
        </footer>
      </section>
    </main>
  );
}
