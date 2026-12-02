import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import { api, ApiRequestError } from "../lib/api.js";
import { usePageMeta } from "../hooks/usePageMeta.js";

const ENQUIRY_TYPES = ["Purchase enquiry", "Commission", "Art consultation", "Exhibition or partnership", "General question"];
const BUDGET_RANGES = ["Under $500", "$500–$2,500", "$2,500–$10,000", "$10,000+"];

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  enquiryType: "",
  artworkOfInterest: "",
  budgetRange: "",
  message: "",
  website: "", // honeypot — always left blank by real visitors
};

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    enquiryType: searchParams.get("type") || "",
    artworkOfInterest: searchParams.get("artwork") || "",
  }));
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");

  usePageMeta({ title: "Make an enquiry", description: "Enquire about a piece, a commission, or a consultation. We reply within one business day." });

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("submitting");
    setFieldErrors({});
    setErrorMessage("");

    try {
      await api.post("/contact", form, { auth: false });
      setStatus("success");
      setForm(emptyForm);
    } catch (err) {
      setStatus("error");
      if (err instanceof ApiRequestError && err.code === "VALIDATION_ERROR") {
        const byField = {};
        (err.details || []).forEach((d) => {
          byField[d.path] = d.message;
        });
        setFieldErrors(byField);
        setErrorMessage("Please fix the highlighted fields and try again.");
      } else if (err instanceof ApiRequestError && err.code === "RATE_LIMITED") {
        setErrorMessage("You've sent several messages recently. Please try again a bit later.");
      } else {
        setErrorMessage("We couldn't send your message. Please try again in a moment.");
      }
    }
  }

  if (status === "success") {
    return (
      <>
        <PageHeader eyebrow="Contact" title="Make an enquiry" />
        <Container className="py-24">
          <div className="mx-auto max-w-md rounded-2xl border border-success/30 bg-success/5 p-10 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
            <h2 className="mt-4 text-xl font-medium text-heading">Enquiry sent</h2>
            <p className="mt-2 text-sm text-body">
              Thank you for reaching out. A member of our team will reply within one business day.
            </p>
            <button
              onClick={() => setStatus("idle")}
              className="mt-6 text-sm font-medium text-brass-dark hover:underline"
            >
              Send another enquiry
            </button>
          </div>
        </Container>
      </>
    );
  }

  return (
    <>
      <PageHeader
        page="contact"
        eyebrow="Contact"
        title="Make an enquiry"
        description="Interested in a piece, a commission, or a consultation? Tell us a little and we'll reply within one business day."
      />

      <Container className="py-16">
        <div className="grid gap-16 lg:grid-cols-3">
          <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2" noValidate>
            {errorMessage && (
              <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
                {errorMessage}
              </p>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Full name" error={fieldErrors.name}>
                <input
                  required
                  value={form.name}
                  onChange={update("name")}
                  className={inputClass(fieldErrors.name)}
                  autoComplete="name"
                />
              </Field>
              <Field label="Email" error={fieldErrors.email}>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  className={inputClass(fieldErrors.email)}
                  autoComplete="email"
                />
              </Field>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Phone (optional)" error={fieldErrors.phone}>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={update("phone")}
                  className={inputClass(fieldErrors.phone)}
                  autoComplete="tel"
                />
              </Field>
              <Field label="Enquiry type" error={fieldErrors.enquiryType}>
                <select value={form.enquiryType} onChange={update("enquiryType")} className={inputClass()}>
                  <option value="">Select one</option>
                  {ENQUIRY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Artwork of interest (optional)" error={fieldErrors.artworkOfInterest}>
                <input
                  value={form.artworkOfInterest}
                  onChange={update("artworkOfInterest")}
                  className={inputClass(fieldErrors.artworkOfInterest)}
                  placeholder="Title of a piece, if you have one in mind"
                />
              </Field>
              <Field label="Budget range (optional)" error={fieldErrors.budgetRange}>
                <select value={form.budgetRange} onChange={update("budgetRange")} className={inputClass()}>
                  <option value="">Prefer not to say</option>
                  {BUDGET_RANGES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Your message" error={fieldErrors.message}>
              <textarea
                required
                rows={6}
                value={form.message}
                onChange={update("message")}
                className={inputClass(fieldErrors.message)}
                placeholder="What are you looking for? Size, medium, timeline, or anything else that helps."
              />
            </Field>

            {/* Honeypot field — hidden from sighted users, ignored by screen readers */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={update("website")}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full rounded-full bg-brass px-6 py-3 text-sm font-medium text-charcoal transition-colors hover:bg-brass-dark hover:text-white disabled:opacity-60 sm:w-auto"
            >
              {status === "submitting" ? "Sending…" : "Send enquiry"}
            </button>
          </form>

          <aside className="space-y-6 text-sm text-body">
            <div>
              <h3 className="font-medium text-heading">Gallery</h3>
              <p className="mt-1">42 Foundry Lane, Providence, RI 02903</p>
            </div>
            <div>
              <h3 className="font-medium text-heading">Phone</h3>
              <p className="mt-1">+1 (401) 555-0173</p>
            </div>
            <div>
              <h3 className="font-medium text-heading">Email</h3>
              <p className="mt-1">hello@ochreandash.gallery</p>
            </div>
            <div>
              <h3 className="font-medium text-heading">Visiting hours</h3>
              <p className="mt-1">Wednesday–Sunday, 11am–6pm ET</p>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-heading">{label}</span>
      <div className="mt-2">{children}</div>
      {error && <p className="mt-1 text-xs text-error">{error}</p>}
    </label>
  );
}

function inputClass(error) {
  return `w-full rounded-xl border bg-surface-raised px-4 py-3 text-sm outline-none focus:border-brass-dark ${
    error ? "border-error" : "border-border"
  }`;
}
