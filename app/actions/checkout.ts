"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getStripe } from "@/lib/stripe";
import { models, colors } from "@/lib/product";

export async function createCheckout(formData: FormData) {
  const modelId = String(formData.get("modelId"));
  const colorId = String(formData.get("colorId"));

  const model = models.find((item) => item.id === modelId);
  const color = colors.find((item) => item.id === colorId);

  if (!model || !color) {
    throw new Error("Unknown model or color");
  }

  const origin = (await headers()).get("origin") ?? "http://localhost:3000";

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: model.priceCents,
          product_data: { name: `${model.name} - ${color.name}` },
        },
        quantity: 1,
      },
    ],
    success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/#buy`,
  });

  if (!session.url) {
    throw new Error("Stripe did not return a checkout URL");
  }

  redirect(session.url);
}
