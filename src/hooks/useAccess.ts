import { useCallback, useMemo, useState } from "react";
import { renewsAtFor } from "../access/plans";
import type { Account, PlanId, Subscription } from "../types";

const ACCOUNTS_KEY = "isosafe.accounts";
const SESSION_KEY = "isosafe.session";
const SUBS_KEY = "isosafe.subscriptions";

type AccountMap = Record<string, Account>;
type SubMap = Record<string, Subscription>;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

async function hashPassword(email: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(`${email.toLowerCase()}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function loadSession(): { account: Account | null; subscription: Subscription | null } {
  const email = localStorage.getItem(SESSION_KEY);
  if (!email) return { account: null, subscription: null };
  const accounts = readJson<AccountMap>(ACCOUNTS_KEY, {});
  const account = accounts[email] ?? null;
  const subs = readJson<SubMap>(SUBS_KEY, {});
  return { account, subscription: account ? (subs[email] ?? null) : null };
}

function isActive(sub: Subscription | null): boolean {
  if (!sub) return false;
  return new Date(sub.renewsAt).getTime() > Date.now();
}

export function useAccess() {
  const initial = loadSession();
  const [account, setAccount] = useState<Account | null>(initial.account);
  const [subscription, setSubscription] = useState<Subscription | null>(
    initial.subscription,
  );
  const [viewingPlans, setViewingPlans] = useState(false);

  const persistSession = useCallback((next: Account | null) => {
    if (next) localStorage.setItem(SESSION_KEY, next.email);
    else localStorage.removeItem(SESSION_KEY);
    setAccount(next);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const key = email.trim().toLowerCase();
      const accounts = readJson<AccountMap>(ACCOUNTS_KEY, {});
      if (accounts[key]) {
        throw new Error("An account with this email already exists. Sign in instead.");
      }
      const next: Account = {
        name: name.trim(),
        email: key,
        passwordHash: await hashPassword(key, password),
        createdAt: new Date().toISOString(),
      };
      accounts[key] = next;
      writeJson(ACCOUNTS_KEY, accounts);
      persistSession(next);
      setSubscription(null);
      setViewingPlans(false);
    },
    [persistSession],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const key = email.trim().toLowerCase();
      const accounts = readJson<AccountMap>(ACCOUNTS_KEY, {});
      const existing = accounts[key];
      if (!existing) {
        throw new Error("No account for that email. Create one first.");
      }
      const hash = await hashPassword(key, password);
      if (hash !== existing.passwordHash) {
        throw new Error("Wrong password.");
      }
      const subs = readJson<SubMap>(SUBS_KEY, {});
      persistSession(existing);
      setSubscription(subs[key] ?? null);
      setViewingPlans(false);
    },
    [persistSession],
  );

  const subscribe = useCallback(
    async (planId: PlanId) => {
      if (!account) throw new Error("Register before choosing a plan.");
      await new Promise((r) => setTimeout(r, 800));
      const next: Subscription = {
        planId,
        status: planId === "monthly" ? "trialing" : "active",
        startedAt: new Date().toISOString(),
        renewsAt: renewsAtFor(planId),
      };
      const subs = readJson<SubMap>(SUBS_KEY, {});
      subs[account.email] = next;
      writeJson(SUBS_KEY, subs);
      setSubscription(next);
      setViewingPlans(false);
    },
    [account],
  );

  const signOut = useCallback(() => {
    persistSession(null);
    setSubscription(null);
    setViewingPlans(false);
  }, [persistSession]);

  const subscribed = isActive(subscription);

  const layer = useMemo((): "register" | "subscribe" | "app" => {
    if (!account) return "register";
    if (!subscribed || viewingPlans) return "subscribe";
    return "app";
  }, [account, subscribed, viewingPlans]);

  return {
    account,
    subscription,
    subscribed,
    layer,
    register,
    signIn,
    subscribe,
    signOut,
    openPlans: () => setViewingPlans(true),
    closePlans: () => setViewingPlans(false),
  };
}
