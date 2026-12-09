"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { effectivePlan, type PlanId } from "@/lib/plans/entitlements";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

export interface Account {
  userId: string;
  email: string;
  name: string | null;
  plan: PlanId;
  /** False until the profile has loaded (the page shows placeholders, never blocks). */
  ready: boolean;
}

const Ctx = createContext<Account | null>(null);

export function useAccount(): Account {
  const a = useContext(Ctx);
  if (!a) throw new Error("useAccount outside the dashboard");
  return a;
}

/** The signed-in person, known instantly from the session; the profile (name, plan) fills in a moment later. */
export function AccountProvider({ userId, email, children }: { userId: string; email: string; children: ReactNode }) {
  const [profile, setProfile] = useState<{ name: string | null; plan: PlanId } | null>(null);

  useEffect(() => {
    let off = false;
    const sb = getSupabaseBrowser();
    if (!sb) return;
    Promise.resolve(sb.from("profiles").select("display_name, plan, plan_expires_at").eq("id", userId).maybeSingle()).then(({ data }) => {
      if (!off) setProfile({ name: data?.display_name ?? null, plan: effectivePlan(data ?? { plan: "free" }) });
    });
    return () => {
      off = true;
    };
  }, [userId]);

  return <Ctx.Provider value={{ userId, email, name: profile?.name ?? null, plan: profile?.plan ?? "free", ready: profile !== null }}>{children}</Ctx.Provider>;
}
