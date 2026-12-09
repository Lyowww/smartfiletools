"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useTx } from "@/i18n/editor-strings";
import { LocalLink } from "@/i18n/provider";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

type Who = { email: string } | null | undefined; // undefined = still checking

/** Header button: the person's initial when signed in, "Sign in" when not. Both go somewhere obvious. */
export function AccountButton({ onNavigate }: { onNavigate?: () => void }) {
  const tx = useTx();
  const [who, setWho] = useState<Who>(undefined);

  useEffect(() => {
    const sb = getSupabaseBrowser();
    if (!sb) {
      Promise.resolve().then(() => setWho(null));
      return;
    }
    let off = false;
    sb.auth.getUser().then(({ data }) => !off && setWho(data.user?.email ? { email: data.user.email } : null));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setWho(s?.user?.email ? { email: s.user.email } : null));
    return () => {
      off = true;
      data.subscription.unsubscribe();
    };
  }, []);

  const label = who ? tx("Dashboard") : tx("Sign in");
  return (
    <LocalLink
      href="/dashboard"
      onClick={onNavigate}
      aria-label={label}
      title={who ? `${label} · ${who.email}` : label}
      className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-accent-soft hover:text-fg"
    >
      {who ? (
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-accent to-fuchsia-500 text-sm font-semibold text-white">{who.email.slice(0, 1).toUpperCase()}</span>
      ) : (
        <Icon name="user" className="size-5" />
      )}
    </LocalLink>
  );
}
