import { FormEvent, useState } from "react";
import { AccessSteps } from "./AccessSteps";

type Props = {
  onRegister: (name: string, email: string, password: string) => Promise<void>;
  onSignIn: (email: string, password: string) => Promise<void>;
};

export function RegistrationGate({ onRegister, onSignIn }: Props) {
  const [mode, setMode] = useState<"register" | "signin">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "register") {
        if (name.trim().length < 2) throw new Error("Enter your name.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          throw new Error("Enter a valid email.");
        }
        if (password.length < 8) throw new Error("Password must be at least 8 characters.");
        if (password !== confirm) throw new Error("Passwords do not match.");
        await onRegister(name, email, password);
      } else {
        await onSignIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not continue.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="gate">
      <header className="gate__brand">
        <p className="eyebrow">IsoSafe · sellable access</p>
        <h1>Drowsiness Guard</h1>
        <p className="gate__lead">
          Layer 1 of 2 — register before detection. Accounts are how we charge
          for Guard and keep Face landmarks on the device.
        </p>
      </header>

      <AccessSteps current={1} />

      <form className="gate__card" onSubmit={(e) => void submit(e)}>
        <div className="gate__tabs">
          <button
            type="button"
            className={mode === "register" ? "gate__tab gate__tab--on" : "gate__tab"}
            onClick={() => setMode("register")}
          >
            Create account
          </button>
          <button
            type="button"
            className={mode === "signin" ? "gate__tab gate__tab--on" : "gate__tab"}
            onClick={() => setMode("signin")}
          >
            Sign in
          </button>
        </div>

        {mode === "register" && (
          <label className="field">
            Full name
            <input
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ada Okonkwo"
              required
            />
          </label>
        )}

        <label className="field">
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@fleet.co"
            required
          />
        </label>

        <label className="field">
          Password
          <input
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
          />
        </label>

        {mode === "register" && (
          <label className="field">
            Confirm password
            <input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn--start" disabled={busy}>
          {busy
            ? "Please wait…"
            : mode === "register"
              ? "Create account → Subscription"
              : "Sign in → Subscription"}
        </button>
        <p className="hint">
          Camera, Face landmarks, and EAR never leave this browser. We only store
          the account locally until the billing API is live.
        </p>
      </form>
    </div>
  );
}
