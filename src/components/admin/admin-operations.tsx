"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminIcon } from "./admin-icon";
import { company, getCompanyDisplayName, socialLinks as approvedSocialLinks } from "../../config/site-content";

type Item = Record<string, unknown>;
type OperationsResource = "enquiries" | "reviews" | "audit-logs";

const titles: Record<OperationsResource, string> = {
  enquiries: "Enquiry Management",
  reviews: "Review Moderation",
  "audit-logs": "Admin Audit Log",
};

const descriptions: Record<OperationsResource, string> = {
  enquiries: "Review customer requests, move each enquiry through follow-up, and keep internal notes for staff.",
  reviews: "Moderate submitted reviews and record traveller verification separately from public approval.",
  "audit-logs": "A read-only record of important changes made in the admin portal.",
};

function text(value: unknown): string {
  if (value === undefined || value === null || value === "") return "—";
  if (typeof value === "object") return String((value as Item).title ?? (value as Item).name ?? "—");
  return String(value);
}

function date(value: unknown, withTime = false): string {
  const parsed = new Date(String(value ?? ""));
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", ...(withTime ? { timeStyle: "short" as const } : {}), timeZone: "Asia/Kolkata" }).format(parsed);
}

function TableShell({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto rounded-xl border border-[#d2d8d4] bg-white"><table className="w-full min-w-[760px] border-collapse text-left">{children}</table></div>;
}

export function AdminOperationsList({ resource, items, total, page = 1, status = "all", q = "" }: { resource: OperationsResource; items: Item[]; total: number; page?: number; status?: string; q?: string }) {
  const headings = resource === "enquiries" ? ["Customer", "Trip request", "Travel date", "Status", "Received"]
    : resource === "reviews" ? ["Traveller", "Package", "Rating", "Moderation", "Verification"]
      : ["Actor", "Action", "Area", "Summary", "When"];
  return <section>
    <div className="mb-7 border-b border-[#d2d8d4] pb-7"><p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#546252]">Operations</p><h1 className="font-display text-4xl leading-tight text-[#171d1b] sm:text-5xl">{titles[resource]}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#59635e]">{descriptions[resource]}</p></div>
    {resource !== "audit-logs" ? <form className="mb-5 flex flex-col gap-3 rounded-xl border border-[#d2d8d4] bg-white p-4 sm:flex-row" method="get">
      <label className="sr-only" htmlFor="admin-search">Search records</label><input className="min-h-11 flex-1 rounded-lg border border-[#c7d0cb] px-3 text-sm outline-none focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/20" defaultValue={q} id="admin-search" name="q" placeholder={resource === "enquiries" ? "Search name, phone, email, package…" : "Search traveller, review or package…"} />
      <label className="sr-only" htmlFor="admin-status">Filter by status</label><select className="min-h-11 rounded-lg border border-[#c7d0cb] px-3 text-sm" defaultValue={status} id="admin-status" name="status"><option value="all">All statuses</option>{resource === "enquiries" ? <><option value="new">New</option><option value="contacted">Contacted</option><option value="follow_up_required">Follow-up required</option><option value="converted">Converted</option><option value="closed">Closed</option></> : <><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="hidden">Hidden</option></>}</select>
      <button className="min-h-11 rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white hover:bg-[#24584a]" type="submit">Apply filters</button>
    </form> : null}
    <div className="mb-4 flex items-center justify-between text-sm text-[#59635e]"><span>{total} persisted record{total === 1 ? "" : "s"}</span><span>Page {page}</span></div>
    {items.length ? <TableShell><thead className="bg-[#eff5f1] text-xs uppercase tracking-wide text-[#546252]"><tr>{headings.map((heading) => <th className="px-5 py-4 font-bold" key={heading}>{heading}</th>)}{resource !== "audit-logs" ? <th className="px-5 py-4 text-right">Action</th> : null}</tr></thead><tbody>
      {items.map((item, index) => {
        const key = String(item._id ?? index);
        if (resource === "enquiries") return <tr className="border-t border-[#e4e9e6] text-sm" key={key}><td className="px-5 py-4"><p className="font-semibold text-[#252b29]">{text(item.customerName)}</p><p className="mt-1 text-xs text-[#78817c]">{text(item.phone)}</p></td><td className="px-5 py-4">{text(item.packageTitleSnapshot ?? item.packageId ?? item.destinationId)}</td><td className="px-5 py-4">{date(item.travelDate)}</td><td className="px-5 py-4"><StatusBadge value={String(item.status ?? "new")} /></td><td className="px-5 py-4">{date(item.createdAt)}</td><td className="px-5 py-4 text-right"><Link className="font-semibold text-[#183f35] hover:underline" href={`/admin/enquiries/${key}`}>Open</Link></td></tr>;
        if (resource === "reviews") return <tr className="border-t border-[#e4e9e6] text-sm" key={key}><td className="px-5 py-4 font-semibold">{text(item.customerName)}</td><td className="px-5 py-4">{text(item.packageTitleSnapshot ?? item.packageId)}</td><td className="px-5 py-4">{String(item.rating ?? "—")} / 5</td><td className="px-5 py-4"><StatusBadge value={String(item.moderationStatus ?? "pending")} /></td><td className="px-5 py-4">{item.isVerifiedTraveller ? "Verified traveller" : "Not verified"}</td><td className="px-5 py-4 text-right"><Link className="font-semibold text-[#183f35] hover:underline" href={`/admin/reviews/${key}`}>Review</Link></td></tr>;
        return <tr className="border-t border-[#e4e9e6] text-sm" key={key}><td className="px-5 py-4">{text(item.adminUserId)}</td><td className="px-5 py-4">{text(item.action).replaceAll("_", " ")}</td><td className="px-5 py-4">{text(item.entityType)}</td><td className="max-w-80 truncate px-5 py-4">{text(item.summary)}</td><td className="px-5 py-4">{date(item.createdAt, true)}</td></tr>;
      })}
    </tbody></TableShell> : <div className="grid min-h-72 place-items-center rounded-xl border border-dashed border-[#aab7b0] bg-white px-6 py-12 text-center"><div className="max-w-lg"><span className="mx-auto grid size-14 place-items-center rounded-xl bg-[#eff5f1] text-[#546252]"><AdminIcon className="size-7" name={resource === "enquiries" ? "enquiry" : resource === "reviews" ? "review" : "history"} /></span><h2 className="mt-5 font-display text-2xl text-[#252b29]">{resource === "enquiries" ? "No enquiries received" : resource === "reviews" ? "No reviews to moderate" : "No admin activity recorded"}</h2><p className="mt-2 text-sm leading-6 text-[#59635e]">{resource === "audit-logs" ? "Important admin actions will appear here as staff manage website content." : "This list reflects stored MongoDB records. New submissions will appear here when received."}</p></div></div>}
    {resource !== "audit-logs" && (page > 1 || items.length === 12) ? <div className="mt-5 flex justify-end gap-2">{page > 1 ? <Link className="rounded-lg border border-[#c7d0cb] bg-white px-4 py-2 text-sm" href={`?page=${page - 1}&status=${status}&q=${encodeURIComponent(q)}`}>Previous</Link> : null}{items.length === 12 ? <Link className="rounded-lg border border-[#c7d0cb] bg-white px-4 py-2 text-sm" href={`?page=${page + 1}&status=${status}&q=${encodeURIComponent(q)}`}>Next</Link> : null}</div> : null}
  </section>;
}

function StatusBadge({ value }: { value: string }) { return <span className="inline-flex rounded-full bg-[#eff5f1] px-2.5 py-1 text-xs font-semibold capitalize text-[#355849]">{value.replaceAll("_", " ")}</span>; }

function useAdminMutation(endpoint: string, method: "PATCH" | "POST" = "PATCH") {
  const router = useRouter(); const [message, setMessage] = useState(""); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  async function send(payload: Record<string, unknown>): Promise<boolean> {
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch(endpoint, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json() as { success?: boolean; error?: { message?: string } };
      if (!response.ok || !data.success) throw new Error(data.error?.message ?? "The update could not be saved.");
      setMessage("Saved to MongoDB."); router.refresh();
      return true;
    } catch (reason) { setError(reason instanceof Error ? reason.message : "The update could not be saved."); }
    finally { setSaving(false); }
    return false;
  }
  return { send, message, error, saving };
}

function Feedback({ message, error }: { message: string; error: string }) { return <>{message ? <p aria-live="polite" className="rounded-lg bg-[#eff5f1] px-4 py-3 text-sm text-[#355849]">{message}</p> : null}{error ? <p aria-live="polite" className="rounded-lg border border-[#e8b7b2] bg-[#fff4f2] px-4 py-3 text-sm text-[#842b24]">{error}</p> : null}</>; }

export function AdminEnquiryDetail({ enquiry }: { enquiry: Item }) {
  const [status, setStatus] = useState(String(enquiry.status ?? "new")); const [note, setNote] = useState("");
  const mutation = useAdminMutation(`/api/v1/admin/enquiries/${String(enquiry._id)}`);
  const noteMutation = useAdminMutation(`/api/v1/admin/enquiries/${String(enquiry._id)}/notes`, "POST");
  const counts = enquiry.travellerCounts as Item | undefined; const history = Array.isArray(enquiry.statusHistory) ? enquiry.statusHistory as Item[] : []; const notes = Array.isArray(enquiry.internalNotes) ? enquiry.internalNotes as Item[] : [];
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!await mutation.send({ status })) return; if (note.trim() && await noteMutation.send({ note: note.trim() })) setNote(""); }
  return <section className="mx-auto max-w-5xl">
    <Link className="text-sm font-semibold text-[#546252] hover:underline" href="/admin/enquiries">← Enquiries</Link>
    <div className="mb-7 mt-5 border-b border-[#d2d8d4] pb-7"><p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#546252]">Private customer request</p><h1 className="font-display text-4xl text-[#171d1b] sm:text-5xl">{text(enquiry.customerName)}</h1><p className="mt-3 text-sm text-[#59635e]">Received {date(enquiry.createdAt, true)} · {text(enquiry.source).replaceAll("_", " ")}</p></div>
    <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
      <article className="rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-7"><h2 className="font-display text-2xl">Trip request</h2><dl className="mt-5 grid gap-4 sm:grid-cols-2">{([["Mobile", enquiry.phone], ["Email", enquiry.email], ["Package", enquiry.packageTitleSnapshot ?? enquiry.packageId], ["Destination", enquiry.destinationId], ["Travel date", date(enquiry.travelDate)], ["Travellers", `${text(counts?.adults)} adults · ${text(counts?.children)} children`], ["Budget", typeof enquiry.budgetAmount === "number" ? `₹${enquiry.budgetAmount.toLocaleString("en-IN")}` : "Not provided"]] as Array<[string, unknown]>).map(([label, value]) => <div key={label}><dt className="text-xs font-semibold uppercase tracking-wide text-[#78817c]">{label}</dt><dd className="mt-1 break-words text-sm text-[#252b29]">{text(value)}</dd></div>)}</dl><div className="mt-6 border-t border-[#e4e9e6] pt-5"><h3 className="text-sm font-semibold">Additional requirements</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#59635e]">{text(enquiry.message)}</p></div></article>
      <div className="space-y-5"><form className="rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-7" onSubmit={submit}><h2 className="font-display text-2xl">Follow-up</h2><label className="mt-5 block text-sm font-semibold" htmlFor="enquiry-status">Enquiry status</label><select className="mt-2 min-h-11 w-full rounded-lg border border-[#c7d0cb] px-3" id="enquiry-status" onChange={(event) => setStatus(event.target.value)} value={status}><option value="new">New</option><option value="contacted">Contacted</option><option value="follow_up_required">Follow-up required</option><option value="converted">Converted</option><option value="closed">Closed</option></select><label className="mt-5 block text-sm font-semibold" htmlFor="enquiry-note">Internal note</label><textarea className="mt-2 min-h-28 w-full rounded-lg border border-[#c7d0cb] p-3 text-sm" id="enquiry-note" maxLength={3000} onChange={(event) => setNote(event.target.value)} placeholder="Visible to authorized staff only" value={note} /><div className="mt-4 space-y-2"><Feedback error={mutation.error || noteMutation.error} message={noteMutation.message || mutation.message} /><button className="min-h-11 rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white disabled:opacity-60" disabled={mutation.saving || noteMutation.saving} type="submit">{mutation.saving || noteMutation.saving ? "Saving…" : "Save updates"}</button></div></form>
      </div>
    </div>
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><section className="rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-7"><h2 className="font-display text-2xl">Status history</h2>{history.length ? <ol className="mt-4 space-y-3">{history.map((entry, index) => <li className="border-l-2 border-[#c7d0cb] pl-3 text-sm" key={index}><span className="font-semibold capitalize">{text(entry.from).replaceAll("_", " ")} → {text(entry.to).replaceAll("_", " ")}</span><time className="mt-1 block text-xs text-[#78817c]">{date(entry.createdAt, true)}</time></li>)}</ol> : <p className="mt-3 text-sm text-[#78817c]">No status changes have been recorded.</p>}</section><section className="rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-7"><h2 className="font-display text-2xl">Internal notes</h2>{notes.length ? <ul className="mt-4 space-y-3">{notes.map((entry, index) => <li className="rounded-lg bg-[#f5fbf7] p-3 text-sm" key={index}><p className="whitespace-pre-wrap">{text(entry.text)}</p><time className="mt-2 block text-xs text-[#78817c]">{date(entry.createdAt, true)}</time></li>)}</ul> : <p className="mt-3 text-sm text-[#78817c]">No internal notes have been added.</p>}</section></div>
  </section>;
}

export function AdminReviewDetail({ review, canViewContact }: { review: Item; canViewContact: boolean }) {
  const [note, setNote] = useState("");
  const moderation = useAdminMutation(`/api/v1/admin/reviews/${String(review._id)}/moderation`);
  const verification = useAdminMutation(`/api/v1/admin/reviews/${String(review._id)}/verification`);
  const featured = useAdminMutation(`/api/v1/admin/reviews/${String(review._id)}/featured`);
  const noteAction = useAdminMutation(`/api/v1/admin/reviews/${String(review._id)}/notes`, "POST");
  const notes = Array.isArray(review.moderationNotes) ? review.moderationNotes as string[] : [];
  async function addNote(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (note.trim() && await noteAction.send({ note: note.trim() })) setNote(""); }
  const status = String(review.moderationStatus ?? "pending");
  const mutationError = [moderation.error, verification.error, featured.error, noteAction.error].filter(Boolean).join(" ");
  const mutationMessage = [moderation.message, verification.message, featured.message, noteAction.message].filter(Boolean).at(-1) ?? "";
  return <section className="mx-auto max-w-5xl">
    <Link className="text-sm font-semibold text-[#546252] hover:underline" href="/admin/reviews">← Reviews</Link>
    <div className="mb-7 mt-5 border-b border-[#d2d8d4] pb-7"><p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#546252]">Review moderation</p><h1 className="font-display text-4xl text-[#171d1b] sm:text-5xl">{text(review.customerName)}</h1><p className="mt-3 text-sm text-[#59635e]">{text(review.packageTitleSnapshot ?? review.packageId)} · {text(review.rating)} / 5 · submitted {date(review.createdAt)}</p></div>
    <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
      <article className="rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-7"><div className="flex flex-wrap gap-2"><StatusBadge value={status} /><StatusBadge value={review.isVerifiedTraveller ? "verified_traveller" : "not_verified"} /></div><p className="mt-5 whitespace-pre-wrap text-base leading-8 text-[#414845]">{text(review.reviewText)}</p><dl className="mt-6 grid gap-3 border-t border-[#e4e9e6] pt-5 sm:grid-cols-2"><div><dt className="text-xs font-semibold uppercase tracking-wide text-[#78817c]">Travel date</dt><dd className="mt-1 text-sm">{date(review.travelDate)}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-[#78817c]">Featured</dt><dd className="mt-1 text-sm">{review.featured ? "Yes" : "No"}</dd></div>{canViewContact ? <><div><dt className="text-xs font-semibold uppercase tracking-wide text-[#78817c]">Private email</dt><dd className="mt-1 text-sm">{text(review.contactEmail)}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-[#78817c]">Private phone</dt><dd className="mt-1 text-sm">{text(review.contactPhone)}</dd></div></> : null}</dl>{!canViewContact ? <p className="mt-5 text-xs text-[#78817c]">Private review contact details are restricted to administrators.</p> : null}</article>
      <aside className="space-y-4 rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-7"><h2 className="font-display text-2xl">Moderation actions</h2><p className="text-sm text-[#59635e]">Approval controls public visibility. Traveller verification is a separate confirmation.</p><div className="grid gap-2 sm:grid-cols-2"><ActionButton disabled={moderation.saving} label="Approve" onClick={() => moderation.send({ status: "approved" })} /><ActionButton disabled={moderation.saving} label="Reject" onClick={() => moderation.send({ status: "rejected" })} /><ActionButton disabled={moderation.saving} label="Hide" onClick={() => moderation.send({ status: "hidden" })} /><ActionButton disabled={featured.saving} label={review.featured ? "Remove feature" : "Feature review"} onClick={() => featured.send({ featured: !review.featured })} /><ActionButton disabled={verification.saving} label={review.isVerifiedTraveller ? "Revoke verification" : "Verify traveller"} onClick={() => verification.send({ verified: !review.isVerifiedTraveller })} /></div><Feedback error={mutationError} message={mutationMessage} /><form className="border-t border-[#e4e9e6] pt-4" onSubmit={addNote}><label className="text-sm font-semibold" htmlFor="review-note">Internal moderation note</label><textarea className="mt-2 min-h-24 w-full rounded-lg border border-[#c7d0cb] p-3 text-sm" id="review-note" maxLength={2000} onChange={(event) => setNote(event.target.value)} value={note} /><button className="mt-3 min-h-10 rounded-lg bg-[#183f35] px-4 text-sm font-semibold text-white disabled:opacity-60" disabled={noteAction.saving || !note.trim()} type="submit">Add note</button></form></aside>
    </div><section className="mt-5 rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-7"><h2 className="font-display text-2xl">Moderation notes</h2>{notes.length ? <ul className="mt-4 space-y-2">{notes.map((item, index) => <li className="rounded-lg bg-[#f5fbf7] p-3 text-sm" key={index}>{item}</li>)}</ul> : <p className="mt-3 text-sm text-[#78817c]">No internal notes have been added.</p>}</section>
  </section>;
}

function ActionButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) { return <button className="min-h-10 rounded-lg border border-[#c7d0cb] px-3 text-sm font-semibold text-[#183f35] hover:bg-[#eff5f1] disabled:opacity-50" disabled={disabled} onClick={onClick} type="button">{label}</button>; }

export function AdminSettingsEditor({ settings }: { settings: Item | null }) {
  const router = useRouter(); const [error, setError] = useState(""); const [saved, setSaved] = useState(false); const [saving, setSaving] = useState(false);
  const value = (key: string, fallback = "") => settings?.[key] === undefined ? fallback : String(settings[key]);
  const [companyName, setCompanyName] = useState(getCompanyDisplayName(value("companyName", company.name))); const [description, setDescription] = useState(value("description", "Travel, made personal. Share your plans with the team and request a quote for your dates.")); const [phones, setPhones] = useState(Array.isArray(settings?.phones) ? (settings.phones as string[]).join("\n") : company.phone); const [emails, setEmails] = useState(Array.isArray(settings?.emails) ? (settings.emails as string[]).join("\n") : company.email); const [officeAddress, setOfficeAddress] = useState(value("officeAddress", company.address)); const [footerContent, setFooterContent] = useState(value("footerContent")); const [socialLinks, setSocialLinks] = useState(Array.isArray(settings?.socialLinks) ? JSON.stringify(settings.socialLinks.map((item) => ({ platform: item.platform, url: item.url })), null, 2) : JSON.stringify(approvedSocialLinks.map((item) => ({ platform: item.label, url: item.href })), null, 2)); const [logo, setLogo] = useState(settings?.logo ? JSON.stringify(settings.logo, null, 2) : "");
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); setSaved(false); setSaving(true);
    try { const payload = { companyName, description, phones: phones.split("\n").map((item) => item.trim()).filter(Boolean), emails: emails.split("\n").map((item) => item.trim()).filter(Boolean), officeAddress, footerContent, socialLinks: JSON.parse(socialLinks), logo: logo.trim() ? JSON.parse(logo) : null };
      const response = await fetch("/api/v1/admin/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }); const result = await response.json() as { success?: boolean; error?: { message?: string } }; if (!response.ok || !result.success) throw new Error(result.error?.message ?? "Settings could not be saved."); setSaved(true); router.refresh();
    } catch (reason) { setError(reason instanceof SyntaxError ? "Logo and social links must contain valid JSON." : reason instanceof Error ? reason.message : "Settings could not be saved."); } finally { setSaving(false); }
  }
  const inputClass = "mt-1.5 min-h-11 w-full rounded-lg border border-[#c7d0cb] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/20";
  return <section className="mx-auto max-w-5xl"><div className="mb-7 border-b border-[#d2d8d4] pb-7"><p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#546252]">Website configuration</p><h1 className="font-display text-4xl text-[#171d1b] sm:text-5xl">Site Settings</h1><p className="mt-3 text-sm leading-6 text-[#59635e]">Manage approved business identity and contact details displayed in the public site footer.</p></div>
    <form className="rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-8" onSubmit={submit}><div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold">Company name<input className={inputClass} maxLength={160} onChange={(e) => setCompanyName(e.target.value)} required value={companyName} /></label><label className="text-sm font-semibold">Logo (JSON)<textarea className={`${inputClass} min-h-24 font-normal`} onChange={(e) => setLogo(e.target.value)} placeholder={'{"url":"/icons/sankalp-holidays-logo.jpg","altText":"Sankalp Holidays"}'} value={logo} /></label><label className="text-sm font-semibold sm:col-span-2">Company description<textarea className={`${inputClass} min-h-24 font-normal`} maxLength={2000} onChange={(e) => setDescription(e.target.value)} value={description} /></label><label className="text-sm font-semibold">Approved phone numbers (one per line)<textarea className={`${inputClass} min-h-28 font-normal`} maxLength={1000} onChange={(e) => setPhones(e.target.value)} value={phones} /></label><label className="text-sm font-semibold">Approved email addresses (one per line)<textarea className={`${inputClass} min-h-28 font-normal`} maxLength={1000} onChange={(e) => setEmails(e.target.value)} value={emails} /></label><label className="text-sm font-semibold sm:col-span-2">Office address (plain text)<textarea className={`${inputClass} min-h-24 font-normal`} maxLength={1000} onChange={(e) => setOfficeAddress(e.target.value)} value={officeAddress} /></label><label className="text-sm font-semibold sm:col-span-2">Footer content<textarea className={`${inputClass} min-h-24 font-normal`} maxLength={2000} onChange={(e) => setFooterContent(e.target.value)} value={footerContent} /></label><label className="text-sm font-semibold sm:col-span-2">Social links (JSON array)<textarea className={`${inputClass} min-h-32 font-mono text-xs font-normal`} onChange={(e) => setSocialLinks(e.target.value)} value={socialLinks} /></label></div>
      <p className="mt-5 text-xs leading-5 text-[#78817c]">No map embeds are supported. Contact values remain empty until approved values are entered.</p><div className="mt-6 space-y-3">{saved ? <p aria-live="polite" className="rounded-lg bg-[#eff5f1] px-4 py-3 text-sm text-[#355849]">Settings saved to MongoDB.</p> : null}{error ? <p aria-live="polite" className="rounded-lg bg-[#fff4f2] px-4 py-3 text-sm text-[#842b24]">{error}</p> : null}</div><div className="mt-6 flex justify-end border-t border-[#e4e9e6] pt-5"><button className="min-h-11 rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white disabled:opacity-60" disabled={saving} type="submit">{saving ? "Saving…" : "Save site settings"}</button></div>
    </form>
  </section>;
}

export function AdminAuditHeader() { return <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#546252]">Security & accountability</p>; }
