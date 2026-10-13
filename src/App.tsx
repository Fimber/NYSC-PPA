import { AccountBar } from "./components/AccountBar";
import { DrowsinessApp } from "./components/DrowsinessApp";
import { RegistrationGate } from "./components/RegistrationGate";
import { SubscriptionGate } from "./components/SubscriptionGate";
import { useAccess } from "./hooks/useAccess";

export default function App() {
  const access = useAccess();

  if (access.layer === "register") {
    return (
      <RegistrationGate onRegister={access.register} onSignIn={access.signIn} />
    );
  }

  if (access.layer === "subscribe" && access.account) {
    return (
      <SubscriptionGate
        account={access.account}
        subscription={access.subscription}
        onSubscribe={access.subscribe}
        onSignOut={access.signOut}
        onBackToApp={access.subscribed ? access.closePlans : undefined}
      />
    );
  }

  if (!access.account || !access.subscription) {
    return null;
  }

  return (
    <>
      <AccountBar
        account={access.account}
        subscription={access.subscription}
        onChangePlan={access.openPlans}
        onSignOut={access.signOut}
      />
      <DrowsinessApp />
    </>
  );
}
