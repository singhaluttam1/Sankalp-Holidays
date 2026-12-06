import { signOut } from "../../auth";
import { AdminIcon } from "./admin-icon";

async function endAdminSession() {
  "use server";
  await signOut({ redirectTo: "/admin/sign-in" });
}

export function SignOutForm() {
  return (
    <form action={endAdminSession}>
      <button
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#c7d0cb] px-4 text-sm font-semibold text-[#183f35] transition-colors hover:bg-[#eff5f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183f35]"
        type="submit"
      >
        <AdminIcon className="size-5" name="sign-out" />
        <span>Sign out</span>
      </button>
    </form>
  );
}
