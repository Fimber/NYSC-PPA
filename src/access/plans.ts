import type { PlanId } from "../types";

export type Plan = {
  id: PlanId;
  name: string;
  price: string;
  cadence: string;
  blurb: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
  badge?: string;
};

export const PLANS: Plan[] = [
  {
    id: "monthly",
    name: "Driver",
    price: "₦2,000",
    cadence: "per month",
    blurb: "One driver, personal calibration, on-device alerts.",
    features: [
      "Live EAR monitoring",
      "WARNING chime + OGAWAKEUP ALARM",
      "Front / rear camera",
      "7-day trial, then ₦2,000 monthly",
    ],
    cta: "Start 7-day trial",
    highlighted: true,
    badge: "Standard",
  },
  {
    id: "annual",
    name: "Driver Annual",
    price: "₦20,000",
    cadence: "per year",
    blurb: "Pay for 10 months, get 12. Same Guard, billed in naira.",
    features: [
      "Everything in Driver",
      "Save ₦4,000 vs monthly",
      "Priority model updates",
      "Billed once a year",
    ],
    cta: "Subscribe ₦20,000 / year",
  },
  {
    id: "fleet",
    name: "Fleet",
    price: "₦2,000",
    cadence: "per driver / month",
    blurb: "For operators who need seats, billing, and a sellable layer.",
    features: [
      "Per-seat billing at ₦2,000",
      "Supervisor-ready accounts",
      "Plan shown on every session",
      "Detection still stays on-device",
    ],
    cta: "Subscribe fleet seat",
  },
];

export function planById(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[0]!;
}

export function renewsAtFor(planId: PlanId, from = new Date()): string {
  const d = new Date(from);
  if (planId === "annual") d.setFullYear(d.getFullYear() + 1);
  else if (planId === "monthly") d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}
