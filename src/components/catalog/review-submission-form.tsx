"use client";

import { useState, type FormEvent } from "react";

export function ReviewSubmissionForm({ packageId, packageTitle }: { packageId: string; packageTitle: string }) {
  const [error, setError] = useState(""); const [sent, setSent] = useState(false); const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const element = event.currentTarget; const form = new FormData(element); setSaving(true); setError(""); setSent(false);
    try {
      const payload = { packageId, customerName: String(form.get("customerName") ?? ""), contactEmail: String(form.get("contactEmail") ?? ""), contactPhone: String(form.get("contactPhone") ?? ""), travelDate: String(form.get("travelDate") ?? ""), rating: Number(form.get("rating")), reviewText: String(form.get("reviewText") ?? "") };
      const response = await fetch("/api/v1/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json() as { success?: boolean; error?: { message?: string } };
      if (!response.ok || !result.success) throw new Error(result.error?.message ?? "Your review could not be submitted.");
      element.reset(); setSent(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Your review could not be submitted."); }
    finally { setSaving(false); }
  }
  const input = "mt-1.5 min-h-11 w-full rounded-lg border border-[#c7d0cb] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/20";
  return <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
    <label className="text-sm font-semibold">Your name *<input autoComplete="name" className={input} maxLength={120} name="customerName" required /></label>
    <label className="text-sm font-semibold">Travel date<input className={input} name="travelDate" type="date" /></label>
    <label className="text-sm font-semibold">Private email<input autoComplete="email" className={input} maxLength={254} name="contactEmail" type="email" /></label>
    <label className="text-sm font-semibold">Private phone<input autoComplete="tel" className={input} maxLength={32} name="contactPhone" type="tel" /></label>
    <label className="text-sm font-semibold">Rating *<select className={input} defaultValue="5" name="rating"><option value="5">5 — Excellent</option><option value="4">4 — Very good</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Needs improvement</option></select></label>
    <label className="text-sm font-semibold sm:col-span-2">Your review of {packageTitle} *<textarea className={`${input} min-h-28 resize-y`} maxLength={5000} name="reviewText" required /></label>
    <div className="sm:col-span-2">{sent ? <p aria-live="polite" className="mb-3 rounded-lg bg-[#eff5f1] px-4 py-3 text-sm text-[#355849]">Thank you. Your review is saved and will be reviewed before it appears publicly.</p> : null}{error ? <p aria-live="polite" className="mb-3 rounded-lg bg-[#fff4f2] px-4 py-3 text-sm text-[#842b24]">{error}</p> : null}<p className="mb-3 text-xs leading-5 text-[#78817c]">Contact information is private and used only for follow-up or verification. Submissions start as pending; publication and traveller verification are separate decisions.</p><button className="min-h-11 rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white disabled:opacity-60" disabled={saving} type="submit">{saving ? "Submitting…" : "Submit review"}</button></div>
  </form>;
}
