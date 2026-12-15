import type { Metadata } from "next";
import { CartSummary } from "./summary";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return <section className="max-w-2xl space-y-6"><h1 className="page-title">Cart</h1><CartSummary /></section>;
}
