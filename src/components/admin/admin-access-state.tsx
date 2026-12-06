import Link from "next/link";
import { AdminIcon } from "./admin-icon";

export function AdminAccessState({
  title = "Admin access is unavailable",
  message = "The admin sign-in service is not ready. Contact the site administrator to finish setup.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f5fbf7] px-5 py-12">
      <section className="w-full max-w-lg rounded-2xl border border-[#d2d8d4] bg-white p-8 text-center sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-xl bg-[#eff5f1] text-[#183f35]">
          <AdminIcon className="size-7" name="lock" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-[#546252]">
          Sankalp Holidays Admin
        </p>
        <h1 className="mt-3 font-display text-3xl text-[#171d1b]">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-[#59635e]">{message}</p>
        <Link
          className="mt-7 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white hover:bg-[#204f43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183f35]"
          href="/"
        >
          Return to public website
        </Link>
      </section>
    </main>
  );
}
