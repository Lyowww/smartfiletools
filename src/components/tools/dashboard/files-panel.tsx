"use client";

import { SavedDocuments } from "./saved-documents";
import { useAccount } from "./account";

export function FilesPanel() {
  const a = useAccount();
  return <SavedDocuments userId={a.userId} plan={a.plan} />;
}
