"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "@/i18n/provider";
import { Button } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

export function SignOutButton() {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();
  return (
    <Button
      variant="secondary"
      onClick={async () => {
        await getSupabaseBrowser()?.auth.signOut();
        router.replace(`/${locale}/login`);
        router.refresh();
      }}
    >
      {t.app.dash.signOut}
    </Button>
  );
}
