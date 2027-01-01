import type { Metadata } from "next";
import { RequireMaster } from "@/components/RequireMaster";
import { WalletPanel } from "@/components/WalletPanel";
import { shreejiMaster } from "@/lib/master";

export const metadata: Metadata = {
  title: "Wallet",
  description: `View wallet balance and transactions for master ${shreejiMaster.code}.`,
};

export default function WalletPage() {
  return (
    <main className="sj-page">
      <h1 className="sj-h1">Master wallet</h1>
      <p className="sj-lead">
        Balance and transactions for {shreejiMaster.name} ({shreejiMaster.code}).
        FASTag registration uses this master wallet.
      </p>
      <div className="mt-5 sm:mt-8">
        <RequireMaster>
          <WalletPanel />
        </RequireMaster>
      </div>
    </main>
  );
}
