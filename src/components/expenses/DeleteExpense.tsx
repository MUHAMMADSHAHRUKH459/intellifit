"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { deleteExpense } from "@/app/(app)/expenses/actions";
import { Button } from "@/components/ui/Button";

export default function DeleteExpense({ id, label }: { id: string; label: string }) {
  const router = useRouter();

  async function remove() {
    if (!window.confirm(`Delete this expense (${label})?`)) return;
    const res = await deleteExpense(id);
    if (res.error) window.alert(res.error);
    router.refresh();
  }

  return (
    <Button variant="ghost" size="icon" onClick={remove} aria-label={`Delete expense ${label}`}>
      <Trash2 className="size-4" />
    </Button>
  );
}
