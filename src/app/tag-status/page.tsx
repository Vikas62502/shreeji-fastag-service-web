import type { Metadata } from "next";
import { TagStatusCheck } from "@/components/TagStatusCheck";

export const metadata: Metadata = {
  title: "Check Bajaj tag status",
  description: "Check Bajaj FASTag status with the tag serial number and vehicle number.",
};

export default function TagStatusPage() {
  return (
    <main className="sj-page max-w-5xl">
      <TagStatusCheck />
    </main>
  );
}
