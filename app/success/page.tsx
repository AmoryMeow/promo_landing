import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SectionLead, SectionTitle } from "@/components/ui/SectionHeading";
import { formatPrice } from "@/lib/format";
import { getOrder } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Thank you — Lumen",
};

type SearchParams = PageProps<"/success">["searchParams"];

export default function SuccessPage({ searchParams }: PageProps<"/success">) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-mist px-6 text-center">
      <Suspense fallback={<p className="text-neutral-600">Checking your payment…</p>}>
        <OrderStatus searchParams={searchParams} />
      </Suspense>
      <Link
        href="/"
        className="mt-10 rounded-full bg-accent px-6 py-3 font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        Back to Lumen
      </Link>
    </main>
  );
}

async function OrderStatus({ searchParams }: { searchParams: SearchParams }) {
  const { session_id: sessionId } = await searchParams;
  const order = await getOrder(typeof sessionId === "string" ? sessionId : undefined);

  if (!order) {
    return (
      <>
        <SectionTitle as="h1">Payment not completed</SectionTitle>
        <SectionLead className="max-w-md text-neutral-600">
          We couldn&apos;t confirm this payment. No money was taken. You can try again from the
          order form.
        </SectionLead>
      </>
    );
  }

  return (
    <>
      <SectionTitle as="h1">Thank you!</SectionTitle>
      <SectionLead className="max-w-md text-neutral-600">
        Your {order.name} is on its way. You paid {formatPrice(order.amountCents)}.
      </SectionLead>
      <p className="mt-2 text-sm text-neutral-600">This was a Stripe test payment.</p>
    </>
  );
}
