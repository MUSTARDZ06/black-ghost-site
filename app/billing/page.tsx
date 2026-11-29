import type { Metadata } from "next";
import { BillingDashboard } from "@/components/billing/BillingDashboard";

export const metadata: Metadata = {
  title: "Billing — BLACK GHOST",
  description: "Manage your BLACK GHOST plan, credits, auto-recharge, and invoices.",
};

export default function BillingPage() {
  return <BillingDashboard />;
}
