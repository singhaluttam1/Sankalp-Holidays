import { AdminIcon, type AdminIconName } from "./admin-icon";
import type { AdminDashboardOverview, DashboardActivity } from "../../modules/dashboard/types/dashboard";

type MetricKey = keyof AdminDashboardOverview["counts"];

const metricCards: Array<{
  key: MetricKey;
  label: string;
  icon: AdminIconName;
}> = [
  { key: "packages", label: "Total Packages", icon: "package" },
  { key: "destinations", label: "Total Destinations", icon: "destination" },
  { key: "enquiries", label: "Total Enquiries", icon: "enquiry" },
  { key: "pendingEnquiries", label: "New / Pending Enquiries", icon: "mail" },
  { key: "reviews", label: "Total Reviews", icon: "review" },
  { key: "pendingReviews", label: "Pending Reviews", icon: "review" },
];

function formatCount(value: number | undefined): string {
  return value === undefined ? "—" : new Intl.NumberFormat("en-IN").format(value);
}

function humanize(value: string): string {
  return value.replaceAll(/[._-]+/g, " ").replaceAll(/\s+/g, " ").trim();
}

function formatActivityDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function MetricCard({
  label,
  icon,
  value,
  connected,
}: {
  label: string;
  icon: AdminIconName;
  value: number | undefined;
  connected: boolean;
}) {
  return (
    <article className="flex min-h-40 flex-col justify-between rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-wide text-[#414845]">{label}</h2>
        <AdminIcon className="size-5 shrink-0 text-[#78817c]" name={icon} />
      </div>
      <div className="mt-7 flex items-end justify-between gap-3">
        <p className="font-display text-4xl leading-none text-[#171d1b]">{formatCount(value)}</p>
        {!connected && <span className="text-xs text-[#78817c]">Not connected</span>}
      </div>
    </article>
  );
}

function ActivityRow({ item }: { item: DashboardActivity }) {
  return (
    <li className="flex flex-col gap-2 border-b border-[#e4e9e6] py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-[#eff5f1] text-[#546252]">
          <AdminIcon className="size-4" name="history" />
        </span>
        <div className="min-w-0">
          <p className="font-semibold capitalize text-[#252b29]">{humanize(item.action)}</p>
          <p className="mt-1 text-xs capitalize text-[#78817c]">{humanize(item.entityType)}</p>
        </div>
      </div>
      <time className="pl-12 text-xs text-[#78817c] sm:pl-0" dateTime={item.createdAt}>
        {formatActivityDate(item.createdAt)}
      </time>
    </li>
  );
}

export function AdminDashboard({ summary }: { summary: AdminDashboardOverview | null }) {
  return (
    <div>
      <section className="flex flex-col gap-5 border-b border-[#d2d8d4] pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#546252]">
            Operations Overview
          </p>
          <h1 className="font-display text-4xl leading-tight text-[#171d1b] sm:text-5xl">
            Dashboard Overview
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#59635e] sm:text-base">
            Manage website content, customer enquiries, traveller reviews, and public site settings.
          </p>
        </div>
        <div
          aria-live="polite"
          className="inline-flex w-fit min-h-11 items-center gap-2 rounded-lg border border-[#c7d0cb] bg-[#eff5f1] px-4 text-sm font-semibold text-[#414845]"
        >
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-full ${summary ? "bg-[#52755e]" : "bg-[#78817c]"}`}
          />
          Database: {summary ? "Connected" : "Not Connected"}
        </div>
      </section>

      <section aria-label="Dashboard metrics" className="mt-7 grid gap-4 sm:grid-cols-2 xl:mt-8 xl:grid-cols-3 xl:gap-5">
        {metricCards.map((metric) => (
          <MetricCard
            connected={summary !== null}
            icon={metric.icon}
            key={metric.key}
            label={metric.label}
            value={summary?.counts[metric.key]}
          />
        ))}
      </section>

      <section aria-labelledby="recent-activity-title" className="mt-5 rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-[#e4e9e6] pb-5">
          <div>
            <h2 id="recent-activity-title" className="font-display text-2xl text-[#171d1b]">
              Recent Activity
            </h2>
            <p className="mt-1 text-sm text-[#78817c]">A record of recent admin changes.</p>
          </div>
          {summary && summary.recentActivity.length > 0 && (
            <span className="text-xs font-semibold uppercase tracking-wide text-[#78817c]">
              Latest {summary.recentActivity.length}
            </span>
          )}
        </div>

        {summary?.recentActivity.length ? (
          <ul>
            {summary.recentActivity.map((item) => <ActivityRow item={item} key={item.id} />)}
          </ul>
        ) : (
          <div className="grid min-h-64 place-items-center py-10 text-center sm:min-h-72">
            <div className="max-w-xl">
              <span className="mx-auto grid size-14 place-items-center rounded-xl bg-[#eff5f1] text-[#78817c]">
                <AdminIcon className="size-7" name="history" />
              </span>
              <p className="mt-5 font-display text-2xl text-[#252b29]">
                {summary ? "No recent activity" : "Awaiting Data"}
              </p>
              <p className="mt-2 text-sm leading-6 text-[#59635e]">
                {summary
                  ? "Recent admin activity will appear here after actions are recorded."
                  : "Recent package updates, destination edits, and staff enquiry activity will appear here once connected."}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
