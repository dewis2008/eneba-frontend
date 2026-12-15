import type { Metadata } from "next";
import { AccountSummary } from "./summary";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return <section className="max-w-2xl space-y-6"><h1 className="page-title">My account</h1><AccountSummary /></section>;
}
