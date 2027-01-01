import type { Metadata } from "next";
import { termsLastUpdated, termsSections } from "@/content/terms";
import {
  LegalEnglishNote,
  LegalTitle,
  LegalTocHeading,
  LegalUpdated,
} from "@/components/LegalChrome";
import { company } from "@/lib/company";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and Conditions for using the Shreeji FASTag Service customer website and FASTag services.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <main className="sj-page">
      <article className="legal-document sj-card px-4 py-6 sm:px-10 sm:py-12">
        <p className="text-sm font-medium uppercase tracking-wide text-[var(--sj-accent-teal)]">
          {company.brandName}
        </p>
        <LegalTitle kind="terms" />
        <LegalUpdated iso="2026-12-30" label={termsLastUpdated} />
        <LegalEnglishNote />

        <nav
          aria-labelledby="terms-toc-heading"
          className="mt-8 rounded-[18px] border border-[var(--sj-border)] bg-[var(--sj-alt)] p-4 sm:p-5"
        >
          <LegalTocHeading id="terms-toc-heading" />
          <ol dir="ltr" className="mt-4 list-decimal space-y-2 pl-5 text-sm text-[var(--sj-primary)]">
            {termsSections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="hover:underline">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div dir="ltr" className="mt-10 space-y-8">
          {termsSections.map((section, index) => (
            <section key={section.id} id={section.id}>
              <h2 className="sj-h2">
                {index + 1}. {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-[var(--sj-text)] sm:text-base">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
