import Image from "next/image";
import Link from "next/link";
import { company } from "@/lib/company";

const services = [
  {
    href: "/signup",
    title: "Create a customer ID",
    body: "Create an account with your mobile number and address, then register a Bajaj FASTag.",
  },
  {
    href: "/bajaj/registration",
    title: "Register a Bajaj FASTag",
    body: "Verify OTP, upload RC and vehicle documents, and register the tag on your vehicle.",
  },
  {
    href: "/tag-status",
    title: "Check Bajaj tag status",
    body: "Enter the tag serial number and vehicle number to check Bajaj tag status.",
  },
  {
    href: "/orders",
    title: "My registrations",
    body: "Review the Bajaj FASTag registrations made with your customer account.",
  },
  {
    href: "/login",
    title: "Sign in",
    body: "Sign in with the email or mobile number used to create your customer ID.",
  },
];

export default function Home() {
  return (
    <main className="sj-page">
      <section className="sj-hero">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="sj-pill">Bajaj FASTag</span>
            <h1 className="mt-4 text-[28px] font-bold tracking-tight text-white sm:text-[34px]">
              {company.brandName}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/90 sm:text-base">
              Create a customer ID, register your Bajaj FASTag, and check tag
              status from one place.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="sj-btn">
                Create account
              </Link>
              <Link href="/bajaj/registration" className="sj-btn-ghost border-white/40 bg-white/15 text-white">
                Register tag
              </Link>
              <Link href="/tag-status" className="sj-btn-ghost border-white/40 bg-white/15 text-white">
                Check tag status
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
        <h2 className="sj-h2">What customers can do</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {services.map((service) => (
            <li key={service.title}>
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
