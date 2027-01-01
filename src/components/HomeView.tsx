"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { company } from "@/lib/company";
import { shop } from "@/lib/shop";

export function HomeView() {
  const { t } = useLanguage();
  const services = [
    { href: "/buy", title: t("serviceCreateTitle"), body: t("serviceCreateBody") },
    { href: "/orders", title: t("serviceTrackTitle"), body: t("serviceTrackBody") },
    { href: "/tag-status", title: t("serviceTagTitle"), body: t("serviceTagBody") },
  ];

  const agentServices = [
    { href: "/agent", title: t("serviceStaffTitle"), body: t("serviceStaffBody") },
    { href: "/bajaj/registration", title: t("registerTagTitle"), body: t("registerTagLead") },
  ];

  return (
    <main className="sj-page">
      <section className="sj-hero">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="mx-auto w-24 shrink-0 rounded-[20px] bg-white p-2 shadow-lg sm:w-36 lg:order-2 lg:w-48 lg:p-3">
            <Image
              src="/shreeji-logo.png"
              alt={company.brandName}
              width={192}
              height={192}
              className="h-auto w-full object-contain"
              priority
            />
          </div>
          <div className="max-w-2xl lg:order-1">
            <span className="sj-pill">Bajaj FASTag · ₹{shop.fastagPrice}</span>
            <h1 className="mt-3 text-[24px] font-bold tracking-tight text-white sm:mt-4 sm:text-[34px]">
              {company.brandName}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/90 sm:mt-3 sm:text-base sm:leading-7">
              {t("homeLead")}
            </p>
            <div className="mt-4 grid gap-2.5 sm:mt-6 sm:flex sm:flex-row sm:gap-3">
              <Link href="/buy" className="sj-btn w-full sm:w-auto">
                {t("createOrder")}
              </Link>
              <Link href="/orders" className="sj-btn-ghost w-full border-white/40 bg-white/15 text-white sm:w-auto">
                {t("trackOrder")}
              </Link>
              <Link href="/tag-status" className="sj-btn-ghost w-full border-white/40 bg-white/15 text-white sm:w-auto">
                {t("checkTagStatus")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 sm:mt-10">
        <h2 className="sj-h2">{t("whatCustomersCanDo")}</h2>
        <ul className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4">
          {services.map((service) => (
            <li key={service.href}>
              <Link href={service.href} className="sj-service-card">
                <span className="block text-[15px] font-semibold text-[var(--sj-text)]">
                  {service.title}
                </span>
                <span className="mt-2 block text-sm leading-6">{service.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 sm:mt-10">
        <h2 className="sj-h2">{t("forAgents")}</h2>
        <ul className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4">
          {agentServices.map((service) => (
            <li key={service.href}>
              <Link href={service.href} className="sj-service-card">
                <span className="block text-[15px] font-semibold text-[var(--sj-text)]">
                  {service.title}
                </span>
                <span className="mt-2 block text-sm leading-6">{service.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
