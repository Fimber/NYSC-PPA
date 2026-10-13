import { useState } from "react";
import { PLANS } from "../access/plans";
import type { Account, PlanId, Subscription } from "../types";
import { AccessSteps } from "./AccessSteps";

type Props = {
  account: Account;
  subscription: Subscription | null;
  onSubscribe: (planId: PlanId) => Promise<void>;
  onSignOut: () => void;
  onBackToApp?: () => void;
};

export function SubscriptionGate({
  account,
  subscription,
  onSubscribe,
  onSignOut,
  onBackToApp,
}: Props) {
  const [busyId, setBusyId] = useState<PlanId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const choose = async (planId: PlanId) => {
    setError(null);
    setBusyId(planId);
    try {
      await onSubscribe(planId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="gate gate--wide">
      <header className="gate__brand">
        <p className="eyebrow">IsoSafe · paid access</p>
        <h1>Choose a subscription</h1>
        <p className="gate__lead">
          Layer 2 of 2 — Guard does not start until a plan is active. Signed in as{" "}
          <strong>{account.name}</strong> ({account.email}).
        </p>
      </header>

      <AccessSteps current={2} />

      <div className="plans">
        {PLANS.map((plan) => (
          <article
            key={plan.id}
            className={`plan ${plan.highlighted ? "plan--hot" : ""}`}
          >
            {plan.badge && <p className="plan__badge">{plan.badge}</p>}
            <h2>{plan.name}</h2>
            <p className="plan__price">
              {plan.price}
              <span>{plan.cadence}</span>
            </p>
            <p className="plan__blurb">{plan.blurb}</p>
            <ul>
              {plan.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <button
              type="button"
              className={plan.highlighted ? "btn btn--start" : "btn btn--ghost"}
              disabled={busyId != null}
              onClick={() => void choose(plan.id)}
            >
              {busyId === plan.id ? "Activating…" : plan.cta}
            </button>
          </article>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="gate__foot">
        <button type="button" className="btn btn--ghost" onClick={onSignOut}>
          Sign out
        </button>
        {subscription && onBackToApp && (
          <button type="button" className="btn btn--ghost" onClick={onBackToApp}>
            Back to Guard
          </button>
        )}
      </div>
      <p className="hint gate__note">
        Checkout is local until the billing backend ships. Detection, camera, and
        EAR still never leave this device.
      </p>
    </div>
  );
}
