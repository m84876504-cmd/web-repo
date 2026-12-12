"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  contactAction,
  createQuoteAction,
  registerAction,
  saveServiceAction,
  submitProposalAction,
  updateBusinessSettingsAction,
  type ActionState,
} from "@/app/actions";

export function ActionFeedback({ state }: { state: ActionState }) {
  if (!state?.error && !state?.success) return null;
  return (
    <p className={`feedback ${state.error ? "feedback-error" : "feedback-success"}`} role="status">
      {state.error ?? state.success}
    </p>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(contactAction, undefined);
  return (
    <form action={action} className="form-grid">
      <label className="trap-field" aria-hidden="true">
        Leave this field empty
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label>Name<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label className="field-wide">Subject<input name="subject" required minLength={3} maxLength={140} /></label>
      <label className="field-wide">Message<textarea name="message" rows={6} required minLength={10} maxLength={5000} /></label>
      <ActionFeedback state={state} />
      <button className="button button-primary field-wide" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export function LoginForm({ loginAction }: { loginAction: (state: ActionState, formData: FormData) => Promise<ActionState> }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="form-grid">
      <label className="field-wide">Email<input name="email" type="email" autoComplete="email" required /></label>
      <label className="field-wide">Password<input name="password" type="password" autoComplete="current-password" maxLength={72} required /></label>
      <ActionFeedback state={state} />
      <button className="button button-primary field-wide" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      <p className="field-wide muted">New to WebCraft? <Link href="/register">Create an account</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, undefined);
  return (
    <form action={action} className="form-grid">
      <label className="field-wide">Name<input name="name" autoComplete="name" required minLength={2} maxLength={80} /></label>
      <label className="field-wide">Email<input name="email" type="email" autoComplete="email" required /></label>
      <label className="field-wide">Password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required /><small>Use at least 12 characters (maximum 72 UTF-8 bytes).</small></label>
      <label className="field-wide">I’m joining as
        <select name="role" defaultValue="BUYER"><option value="BUYER">Buyer</option><option value="SELLER">Seller</option></select>
      </label>
      <ActionFeedback state={state} />
      <button className="button button-primary field-wide" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
    </form>
  );
}

type PackageValues = {
  name: string;
  description: string;
  price: string;
  deliveryDays: number;
  revisionCount: number;
};

type ExistingService = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  pricingType: "FIXED" | "HOURLY";
  status: "DRAFT" | "PUBLISHED";
  extrasText: string;
  packages: PackageValues[];
};

export function ServiceEditor({
  categories,
  service,
}: {
  categories: { id: string; name: string }[];
  service?: ExistingService;
}) {
  const [state, action, pending] = useActionState(saveServiceAction, undefined);
  const getPackage = (name: PackageValues["name"], index: number): PackageValues => {
    return service?.packages.find((item) => item.name === name) ?? {
      name,
      description: ["A focused starter scope.", "More features and polish.", "A complete, tailored solution."][index],
      price: service?.packages[0]?.price ?? "",
      deliveryDays: 7 + index * 3,
      revisionCount: 2 + index,
    };
  };
  return (
    <form action={action} className="form-grid editor-form">
      {service && <input type="hidden" name="id" value={service.id} />}
      <label>Service title<input name="title" defaultValue={service?.title} required minLength={5} maxLength={100} /></label>
      <label>Category<select name="categoryId" defaultValue={service?.categoryId ?? categories[0]?.id} required>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
      <label className="field-wide">Description<textarea name="description" rows={4} defaultValue={service?.description} required minLength={30} maxLength={5000} /></label>
      <label>Pricing model<select name="pricingType" defaultValue={service?.pricingType ?? "FIXED"}><option value="FIXED">Fixed project</option><option value="HOURLY">Hourly</option></select></label>
      <label>Listing status<select name="status" defaultValue={service?.status ?? "DRAFT"}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select></label>
      <div className="field-wide package-editor">
        <h3>Packages</h3>
        <p className="muted">Each package is independently priced and includes its own delivery and revision terms. Hourly listings use package prices as the hourly rate. The lowest package price is shown as the service starting price.</p>
        <div className="package-editor-grid">
          {(["Basic", "Standard", "Premium"] as const).map((name, index) => {
            const item = getPackage(name, index);
            return (
              <fieldset className="package-fieldset" key={name}>
                <legend>{name}</legend>
                <label>Package price / hourly rate (USD)<input name={`package${name}Price`} type="number" min="0.01" step="0.01" defaultValue={item.price} required /></label>
                <label>Delivery days<input name={`package${name}Delivery`} type="number" min="1" max="365" defaultValue={item.deliveryDays} required /></label>
                <label>Revisions<input name={`package${name}Revisions`} type="number" min="0" max="100" defaultValue={item.revisionCount} required /></label>
                <label>What&apos;s included<textarea name={`package${name}Description`} rows={2} defaultValue={item.description} required maxLength={500} /></label>
              </fieldset>
            );
          })}
        </div>
      </div>
      <label className="field-wide">Optional extras <small>One per line: extra name | USD price | additional days</small>
        <textarea name="extras" rows={3} placeholder={"Priority delivery | 25 | 2\nAdditional revision | 10 | 1"} defaultValue={service?.extrasText} />
      </label>
      <ActionFeedback state={state} />
      <button className="button button-primary field-wide" disabled={pending}>{pending ? "Saving…" : "Save service & packages"}</button>
    </form>
  );
}

export function QuoteRequestForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createQuoteAction, undefined);
  return (
    <form action={action} className="form-grid">
      <label className="field-wide">Project title<input name="title" required minLength={5} maxLength={120} /></label>
      <label>Category<select name="categoryId" required>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
      <label>Minimum budget (USD)<input name="budgetMin" type="number" min="0" step="0.01" /></label>
      <label>Maximum budget (USD)<input name="budgetMax" type="number" min="0" step="0.01" /></label>
      <label className="field-wide">Project overview<textarea name="description" rows={3} minLength={20} maxLength={2000} required /></label>
      <label className="field-wide">Requirements<textarea name="requirements" rows={6} minLength={20} maxLength={5000} required placeholder="What should the deliverable include? Mention key features, timeline, and any constraints." /></label>
      <ActionFeedback state={state} />
      <button className="button button-primary field-wide" disabled={pending}>{pending ? "Submitting…" : "Send quote request"}</button>
    </form>
  );
}

export function ProposalForm({ requestId }: { requestId: string }) {
  const [state, action, pending] = useActionState(submitProposalAction, undefined);
  return (
    <form action={action} className="form-grid proposal-form">
      <input type="hidden" name="requestId" value={requestId} />
      <label>Proposed price (USD)<input name="quotationPrice" type="number" min="0.01" step="0.01" required /></label>
      <label>Delivery days<input name="deliveryDays" type="number" min="1" max="365" required /></label>
      <label className="field-wide">Proposed solution<textarea name="solution" rows={3} minLength={20} maxLength={3000} required /></label>
      <ActionFeedback state={state} />
      <button className="button button-secondary field-wide" disabled={pending}>{pending ? "Sending…" : "Send quotation"}</button>
    </form>
  );
}

type SettingsValues = {
  businessName: string;
  companyIntroduction: string;
  officialEmail: string;
  supportEmail: string;
  phoneNumber: string;
  whatsappNumber: string;
  businessAddress: string;
  businessLocation: string;
  businessHours: string;
  websiteUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  xUrl: string;
  tiktokUrl: string;
  whatsappBusinessUrl: string;
  contactPageIntro: string;
  platformCommission: string;
  optionalServiceFee: string;
};

const settingsFields: { name: keyof SettingsValues; label: string; kind?: "textarea" | "email" | "url" }[] = [
  { name: "businessName", label: "Business name" },
  { name: "companyIntroduction", label: "Company introduction", kind: "textarea" },
  { name: "officialEmail", label: "Official email", kind: "email" },
  { name: "supportEmail", label: "Customer support email", kind: "email" },
  { name: "phoneNumber", label: "Business contact number" },
  { name: "whatsappNumber", label: "WhatsApp number" },
  { name: "businessAddress", label: "Business address" },
  { name: "businessLocation", label: "Business location" },
  { name: "businessHours", label: "Business hours" },
  { name: "websiteUrl", label: "Website URL", kind: "url" },
  { name: "facebookUrl", label: "Facebook", kind: "url" },
  { name: "instagramUrl", label: "Instagram", kind: "url" },
  { name: "linkedinUrl", label: "LinkedIn", kind: "url" },
  { name: "youtubeUrl", label: "YouTube", kind: "url" },
  { name: "xUrl", label: "X (Twitter)", kind: "url" },
  { name: "tiktokUrl", label: "TikTok", kind: "url" },
  { name: "whatsappBusinessUrl", label: "WhatsApp Business link", kind: "url" },
  { name: "contactPageIntro", label: "Contact page introduction", kind: "textarea" },
];

export function BusinessSettingsForm({ settings }: { settings: SettingsValues }) {
  const [state, action, pending] = useActionState(updateBusinessSettingsAction, undefined);
  return (
    <form action={action} className="form-grid admin-settings">
      {settingsFields.map((item) => (
        <label key={item.name} className={item.kind === "textarea" ? "field-wide" : ""}>{item.label}
          {item.kind === "textarea"
            ? <textarea name={item.name} rows={3} defaultValue={settings[item.name]} maxLength={2000} />
            : <input name={item.name} type={item.kind ?? "text"} defaultValue={settings[item.name]} maxLength={500} />}
        </label>
      ))}
      <label>Platform commission (%)<input name="platformCommission" type="number" min="0" max="100" step="0.01" defaultValue={settings.platformCommission} required /></label>
      <label>Optional service fee (%)<input name="optionalServiceFee" type="number" min="0" max="100" step="0.01" defaultValue={settings.optionalServiceFee} required /></label>
      <ActionFeedback state={state} />
      <button className="button button-primary field-wide" disabled={pending}>{pending ? "Saving…" : "Save business settings"}</button>
    </form>
  );
}
