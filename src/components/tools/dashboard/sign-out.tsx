"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

export function SignOutButton() {
  const router = useRouter();
  const t = useT();
  return (
    <Button
      variant="secondary"
      onClick={async () => {
        await getSupabaseBrowser()?.auth.signOut();
        router.refresh();
      }}
    >
      {t.app.dash.signOut}
    </Button>
  );
}
