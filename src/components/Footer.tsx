import Image from "next/image";
import Link from "next/link";
import { company, displayOrPending } from "@/lib/company";

export function Footer() {
  return (
    <footer className="mt-auto bg-gradient-to-br from-[#241552] via-[#3B2F7E] to-[#146B80] text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/shreeji-mark.png"
              alt=""
              width={52}
              height={52}
              className="h-12 w-12 rounded-2xl bg-white object-contain p-1"
            />
            <p className="text-lg font-semibold">{company.brandName}</p>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-white/80">
            Create a customer ID, register a Bajaj FASTag, and check tag status
            from one portal.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide">Legal</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            <li>
              <Link href="/privacy-policy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide">Contact</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            <li>{displayOrPending(company.privacyEmail, "Privacy email")}</li>
            <li>{displayOrPending(company.phone, "Phone")}</li>
            <li>{displayOrPending(company.address, "Address")}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-white/70 sm:px-6">
          © {company.lastUpdatedIso.slice(0, 4)} {company.brandName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
