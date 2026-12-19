import "server-only";

import { getStripe } from "@/lib/stripe";

export type Order = {
  name: string;
  amountCents: number;
};

export async function getOrder(
  sessionId: string | undefined,
): Promise<Order | null> {
  if (!sessionId) {
    return null;
  }

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ["line_items"],
    });

    if (session.payment_status !== "paid") return null;

    return {
      name: session.line_items?.data[0]?.description ?? "Lumen",
      amountCents: session.amount_total ?? 0,
    };
  } catch {
    return null;
  }
}
