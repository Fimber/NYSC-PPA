import { planById } from "../access/plans";
import type { Account, Subscription } from "../types";

type Props = {
  account: Account;
  subscription: Subscription;
  onChangePlan: () => void;
  onSignOut: () => void;
};

export function AccountBar({
  account,
  subscription,
  onChangePlan,
  onSignOut,
}: Props) {
  const plan = planById(subscription.planId);
  const trial = subscription.status === "trialing";
  return (
    <div className="account-bar">
      <div className="account-bar__who">
        <span className="account-bar__dot" />
        <span>
          <strong>{account.name}</strong>
          <em>{account.email}</em>
        </span>
      </div>
      <div className="account-bar__plan">
        <span className={`chip ${trial ? "chip--trial" : "chip--paid"}`}>
          {trial ? "Trial" : "Subscribed"} · {plan.name}
        </span>
        <button type="button" className="btn btn--tiny" onClick={onChangePlan}>
          Change plan
        </button>
        <button type="button" className="btn btn--tiny" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}
