import type { Metadata } from "next";
import {
  privacyPolicyIntro,
  privacyPolicySections,
} from "@/content/privacy-policy";
import {
  LegalEnglishNote,
  LegalTitle,
  LegalTocHeading,
  LegalUpdated,
} from "@/components/LegalChrome";
import { company, displayOrPending, isPending } from "@/lib/company";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read how Shreeji FASTag Service collects, uses, stores, shares, and protects customer information for account, order, payment, and FASTag registration services.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    title: "Privacy Policy | Shreeji FASTag Service",
    description:
      "Privacy Policy for Shreeji FASTag Service customer accounts, FASTag orders, payments, and registration.",
    type: "article",
  },
};

export default function PrivacyPolicyPage() {
  const contactPending =
    isPending(company.legalName) ||
    isPending(company.address) ||
    isPending(company.privacyEmail) ||
    isPending(company.phone) ||
    isPending(company.grievanceOfficerName);

  return (
    <main className="sj-page">
      <article className="legal-document sj-card px-4 py-6 sm:px-10 sm:py-12">
        <p className="text-sm font-medium uppercase tracking-wide text-[var(--sj-accent-teal)]">
          {company.brandName}
        </p>
        <LegalTitle kind="privacy" />
        <LegalUpdated iso={company.lastUpdatedIso} label={company.lastUpdated} />
        <LegalEnglishNote />

        <div dir="ltr" className="mt-8 space-y-4 text-sm leading-7 text-[var(--sj-text)] sm:text-base">
          {privacyPolicyIntro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <nav
          aria-labelledby="toc-heading"
          className="mt-8 rounded-[18px] border border-[var(--sj-border)] bg-[var(--sj-alt)] p-4 sm:mt-10 sm:p-5"
        >
          <LegalTocHeading id="toc-heading" />
          <ol dir="ltr" className="mt-4 list-decimal space-y-2 pl-5 text-sm text-[var(--sj-primary)]">
            {privacyPolicySections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sj-accent-teal)]"
                >
                  {section.number}. {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div dir="ltr" className="mt-10 space-y-10">
          {privacyPolicySections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`}>
              <h2 id={`${section.id}-heading`} className="sj-h2">
                {section.number}. {section.title}
              </h2>
              <div className="mt-4 space-y-5 text-sm leading-7 text-[var(--sj-text)] sm:text-base">
                {section.blocks.map((block, index) => (
                  <div key={`${section.id}-${index}`}>
                    {block.heading ? (
                      <h3 className="text-lg font-semibold text-[var(--sj-text)]">
                        {block.heading}
                      </h3>
                    ) : null}
                    {block.paragraphs?.map((paragraph) => (
                      <p key={paragraph} className={block.heading ? "mt-3" : undefined}>
                        {paragraph}
                      </p>
                    ))}
                    {block.bullets ? (
                      <ul className="mt-3 list-disc space-y-2 pl-5">
                        {block.bullets.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}

                {section.id === "contact-and-grievance" ? (
                  <div className="rounded-[18px] border border-[var(--sj-border)] bg-[var(--sj-service)] p-5">
                    <h3 className="text-lg font-semibold text-[var(--sj-text)]">
                      Published contact details
                    </h3>
                    {contactPending ? (
                      <p className="mt-3 text-sm leading-6 text-[var(--sj-muted)]">
                        The following details require confirmation by the
                        business team before they are treated as final published
                        contact information.
                      </p>
                    ) : null}
                    <dl className="mt-4 space-y-3 text-sm">
                      <div>
                        <dt className="font-semibold text-[var(--sj-text)]">
                          Legal entity
                        </dt>
                        <dd>{displayOrPending(company.legalName, "Registered company name")}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[var(--sj-text)]">Address</dt>
                        <dd>{displayOrPending(company.address, "Company address")}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[var(--sj-text)]">
                          Privacy email
                        </dt>
                        <dd>
                          {displayOrPending(company.privacyEmail, "Privacy email address")}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[var(--sj-text)]">Phone</dt>
                        <dd>{displayOrPending(company.phone, "Phone number")}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[var(--sj-text)]">
                          Grievance officer
                        </dt>
                        <dd>
                          {displayOrPending(
                            company.grievanceOfficerName,
                            "Grievance officer name",
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[var(--sj-text)]">
                          Grievance officer email
                        </dt>
                        <dd>
                          {displayOrPending(
                            company.grievanceOfficerEmail,
                            "Grievance officer email",
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[var(--sj-text)]">
                          Grievance officer phone
                        </dt>
                        <dd>
                          {displayOrPending(
                            company.grievanceOfficerPhone,
                            "Grievance officer phone",
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
