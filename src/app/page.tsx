import Image from "next/image";
import Link from "next/link";
import { company } from "@/lib/company";
import { shop } from "@/lib/shop";

const services = [
  {
    href: "/buy",
    title: "Create a FASTag order",
    body: "Place a Bajaj FASTag order with your name, car number, and delivery details. No customer ID is required.",
  },
  {
    href: "/orders",
    title: "Track an order",
    body: "Check order status with the order code and mobile number.",
  },
  {
    href: "/tag-status",
    title: "Check Bajaj tag status",
    body: "Enter the tag serial number and vehicle number to check Bajaj tag status.",
  },
  {
    href: "/login",
    title: "Staff sign in",
    body: "Master sign-in for wallet, registrations, and the full order list.",
  },
];

export default function Home() {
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
              Create a Bajaj FASTag order directly. No customer ID is required.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/buy" className="sj-btn">
                Create order
              </Link>
              <Link href="/orders" className="sj-btn-ghost border-white/40 bg-white/15 text-white">
                Track order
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
