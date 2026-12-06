"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

type PackageOption = {
  id: string;
  title: string;
  slug: string;
  destinations?: Array<{ id: string; name: string }>;
};

type DestinationOption = { id: string; name: string; slug: string };
type FormVariant = "inline" | "contact-page";

const CUSTOM_DESTINATION = "__custom_destination__";

export function EnquiryForm({
  packages,
  destinations,
  initialPackageSlug,
  variant = "inline",
}: {
  packages: PackageOption[];
  destinations: DestinationOption[];
  initialPackageSlug?: string;
  variant?: FormVariant;
}) {
  const initialPackage = packages.find((item) => item.slug === initialPackageSlug);
  const initialDestinationId = initialPackage?.destinations?.[0]?.id ?? "";
  const isContactPage = variant === "contact-page";
  const [packageId, setPackageId] = useState(initialPackage?.id ?? "");
  const [destinationChoice, setDestinationChoice] = useState(initialDestinationId);
  const [customDestination, setCustomDestination] = useState("");
  const [adults, setAdults] = useState("1");
  const [children, setChildren] = useState("0");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleDestinationChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    setDestinationChoice(value);
    if (value === CUSTOM_DESTINATION) {
      setPackageId("");
      return;
    }

    const selectedPackage = packages.find((item) => item.id === packageId);
    if (
      selectedPackage &&
      !selectedPackage.destinations?.some((destination) => destination.id === value)
    ) {
      setPackageId("");
    }
  }

  function handlePackageChange(event: ChangeEvent<HTMLSelectElement>) {
    const selectedId = event.target.value;
    const selectedPackage = packages.find((item) => item.id === selectedId);
    setPackageId(selectedId);
    const linkedDestinationId = selectedPackage?.destinations?.[0]?.id;
    if (linkedDestinationId) setDestinationChoice(linkedDestinationId);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const messageText = String(form.get("message") ?? "").trim();
    const customDestinationText = String(form.get("customDestination") ?? "").trim();
    const message = [
      destinationChoice === CUSTOM_DESTINATION && customDestinationText
        ? `Preferred destination: ${customDestinationText}`
        : "",
      messageText,
    ]
      .filter(Boolean)
      .join("\n\n");

    const payload = {
      customerName: String(form.get("customerName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      destinationId:
        destinationChoice && destinationChoice !== CUSTOM_DESTINATION
          ? destinationChoice
          : undefined,
      packageId: packageId || undefined,
      travelDate: String(form.get("travelDate") ?? ""),
      adults: Number(form.get("adults") ?? 1),
      children: Number(form.get("children") ?? 0),
      budgetAmount: String(form.get("budgetAmount") ?? ""),
      message,
    };

    try {
      const response = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        success?: boolean;
        error?: { message?: string };
      };
      if (!response.ok || !result.success) {
        throw new Error(result.error?.message ?? "Your enquiry could not be submitted.");
      }

      setSuccess(true);
      formElement.reset();
      setPackageId("");
      setDestinationChoice("");
      setCustomDestination("");
      setAdults("1");
      setChildren("0");
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Your enquiry could not be submitted.",
      );
    } finally {
      setSaving(false);
    }
  }

  const fieldClass = isContactPage
    ? "mt-2 min-h-[58px] w-full rounded-xl border border-[#c7d0cb] bg-white px-4 py-3 text-base text-[#171d1b] outline-none transition focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/20"
    : "mt-1.5 min-h-11 w-full rounded-lg border border-[#c7d0cb] bg-white px-3 py-2.5 text-sm text-[#171d1b] outline-none focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/20";
  const formGridClass = isContactPage
    ? "mt-7 grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2"
    : "mt-6 grid gap-4 sm:grid-cols-2";
  const travelDateField = (
    <label className="text-sm font-semibold text-[#252b29]">
      Preferred travel date
      <input
        className={fieldClass}
        min={new Date().toISOString().slice(0, 10)}
        name="travelDate"
        type="date"
      />
    </label>
  );
  const totalTravellers =
    (Number.isFinite(Number(adults)) ? Number(adults) : 0) +
    (Number.isFinite(Number(children)) ? Number(children) : 0);

  function renderFeedback() {
    return (
      <div className={isContactPage ? "lg:col-span-2" : "sm:col-span-2"}>
        {success ? (
          <p
            aria-live="polite"
            className="mb-3 rounded-lg bg-[#eff5f1] px-4 py-3 text-sm text-[#355849]"
            role="status"
          >
            Thank you. Your travel enquiry has been received.
          </p>
        ) : null}
        {error ? (
          <p
            aria-live="assertive"
            className="mb-3 rounded-lg border border-[#e8b7b2] bg-[#fff4f2] px-4 py-3 text-sm text-[#842b24]"
            role="alert"
          >
            {error}
          </p>
        ) : null}
        <button
          className={`min-h-12 rounded-xl bg-[#183f35] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#24584a] disabled:cursor-wait disabled:opacity-60 ${isContactPage ? "w-full sm:w-auto" : ""}`}
          disabled={saving}
          type="submit"
        >
          {saving ? "Sending…" : "Send travel enquiry"}
          {isContactPage ? <span aria-hidden="true" className="ml-3 text-lg">→</span> : null}
        </button>
      </div>
    );
  }

  return (
    <form className={formGridClass} onSubmit={submit}>
      <label className="text-sm font-semibold text-[#252b29]">
        Full name *
        <input
          autoComplete="name"
          className={fieldClass}
          maxLength={160}
          name="customerName"
          placeholder={isContactPage ? "Enter your full name" : undefined}
          required
        />
      </label>
      <label className="text-sm font-semibold text-[#252b29]">
        Mobile number *
        <input
          autoComplete="tel"
          className={fieldClass}
          maxLength={32}
          name="phone"
          placeholder={isContactPage ? "+91 98765 43210" : undefined}
          required
          type="tel"
        />
      </label>
      <label className="text-sm font-semibold text-[#252b29]">
        Email address{isContactPage ? " *" : " (optional)"}
        <input
          autoComplete="email"
          className={fieldClass}
          maxLength={254}
          name="email"
          placeholder={isContactPage ? "you@example.com" : undefined}
          required={isContactPage}
          type="email"
        />
      </label>
      {!isContactPage ? travelDateField : null}
      <label className="text-sm font-semibold text-[#252b29]">
        Destination{isContactPage ? " *" : ""}
        <select
          className={fieldClass}
          onChange={handleDestinationChange}
          required={isContactPage}
          value={destinationChoice}
        >
          <option value="">
            {isContactPage ? "Select a destination" : "Choose a destination or describe a custom trip below"}
          </option>
          {destinations.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
          {isContactPage ? (
            <option value={CUSTOM_DESTINATION}>Other / custom trip</option>
          ) : null}
        </select>
      </label>
      {isContactPage && destinationChoice === CUSTOM_DESTINATION ? (
        <label className="text-sm font-semibold text-[#252b29] lg:col-span-2">
          Preferred destination *
          <input
            autoComplete="off"
            className={fieldClass}
            maxLength={120}
            name="customDestination"
            placeholder="Tell us where you would like to travel"
            required
            value={customDestination}
            onChange={(event) => setCustomDestination(event.target.value)}
          />
        </label>
      ) : null}
      <label className="text-sm font-semibold text-[#252b29]">
        Package (optional)
        <select
          className={fieldClass}
          onChange={handlePackageChange}
          value={packageId}
        >
          <option value="">No specific package selected</option>
          {packages.map((item) => (
            <option key={item.id} value={item.id}>{item.title}</option>
          ))}
        </select>
      </label>
      {isContactPage ? travelDateField : null}
      {isContactPage ? (
        <div className="grid grid-cols-2 gap-4 lg:col-span-2 lg:grid-cols-3">
          <label className="col-span-2 text-sm font-semibold text-[#252b29] lg:col-span-1">
            Number of travellers
            <input
              aria-label="Total number of travellers, calculated from adults and children"
              className={`${fieldClass} bg-[#eff5f1]`}
              readOnly
              value={totalTravellers}
            />
          </label>
          <label className="text-sm font-semibold text-[#252b29]">
            Adults
            <input
              className={fieldClass}
              max={100}
              min={1}
              name="adults"
              onChange={(event) => setAdults(event.target.value)}
              required
              type="number"
              value={adults}
            />
          </label>
          <label className="text-sm font-semibold text-[#252b29]">
            Children
            <input
              className={fieldClass}
              max={100}
              min={0}
              name="children"
              onChange={(event) => setChildren(event.target.value)}
              required
              type="number"
              value={children}
            />
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold text-[#252b29]">
            Adults
            <input className={fieldClass} defaultValue={1} max={100} min={1} name="adults" required type="number" />
          </label>
          <label className="text-sm font-semibold text-[#252b29]">
            Children
            <input className={fieldClass} defaultValue={0} max={100} min={0} name="children" required type="number" />
          </label>
        </div>
      )}
      <label className={`text-sm font-semibold text-[#252b29] ${isContactPage ? "lg:col-span-2" : ""}`}>
        Optional budget (₹)
        <input
          className={fieldClass}
          min={0}
          name="budgetAmount"
          placeholder={isContactPage ? "Estimated budget per person" : undefined}
          step={1}
          type="number"
        />
      </label>
      <label className={`text-sm font-semibold text-[#252b29] ${isContactPage ? "lg:col-span-2" : "sm:col-span-2"}`}>
        Additional requirements / message
        <textarea
          className={`${fieldClass} min-h-32 resize-y`}
          maxLength={destinationChoice === CUSTOM_DESTINATION ? 4800 : 5000}
          name="message"
          placeholder={isContactPage ? "Tell us about your travel preferences or requirements…" : "Tell us about your destination, trip preferences, or anything else the team should know."}
        />
      </label>
      {renderFeedback()}
    </form>
  );
}
