"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { deleteMember } from "@/app/(app)/members/actions";
import { Button } from "@/components/ui/Button";

export default function DeleteMember({ id, name }: { id: string; name: string }) {
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete ${name}?\n\nThey will be removed from all lists. Their payment history is kept for the records.`)) return;
    setBusy(true);
    const res = await deleteMember(id);
    // On success the action redirects, so we only get here on an error
    if (res?.error) {
      window.alert(res.error);
      setBusy(false);
    }
  }

  return (
    <Button variant="secondary" onClick={remove} disabled={busy}>
      <Trash2 className="size-4" /> {busy ? "Deleting..." : "Delete"}
    </Button>
  );
}
