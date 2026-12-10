"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";

type InstallEvent = Event & { prompt: () => Promise<void> };

/** A shortcut to the website, shown only in browsers that offer one (Chrome, Edge, Android). */
export function InstallButton() {
  const tx = useTx();
  const [event, setEvent] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  if (!event) return null;
  return (
    <Button
      size="sm"
      variant="secondary"
      icon="plus"
      onClick={async () => {
        await event.prompt();
        setEvent(null);
      }}
    >
      {tx("Add to home screen")}
    </Button>
  );
}
