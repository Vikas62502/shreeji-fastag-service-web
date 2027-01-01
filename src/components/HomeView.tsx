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
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="sj-pill">Bajaj FASTag · ₹{shop.fastagPrice}</span>
            <h1 className="mt-4 text-[28px] font-bold tracking-tight text-white sm:text-[34px]">
              {company.brandName}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/90 sm:text-base">
              {t("homeLead")}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/buy" className="sj-btn">
                {t("createOrder")}
              </Link>
              <Link href="/orders" className="sj-btn-ghost border-white/40 bg-white/15 text-white">
                {t("trackOrder")}
              </Link>
              <Link href="/tag-status" className="sj-btn-ghost border-white/40 bg-white/15 text-white">
                {t("checkTagStatus")}
              </Link>
            </div>
          </div>
          <div className="mx-auto w-40 shrink-0 rounded-[24px] bg-white p-3 shadow-lg sm:w-48">
            <Image
              src="/shreeji-logo.png"
              alt={company.brandName}
              width={192}
              height={192}
              className="h-auto w-full object-contain"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="sj-h2">{t("whatCustomersCanDo")}</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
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

      <section className="mt-10">
        <h2 className="sj-h2">{t("forAgents")}</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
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
