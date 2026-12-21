"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { deleteSalary } from "@/app/(app)/staff/actions";
import { Button } from "@/components/ui/Button";

export default function DeleteSalary({ id, staffId, label }: { id: string; staffId: string; label: string }) {
  const router = useRouter();

  async function remove() {
    if (!window.confirm(`Delete the salary record for ${label}?`)) return;
    const res = await deleteSalary(id, staffId);
    if (res.error) window.alert(res.error);
    router.refresh();
  }

  return (
    <Button variant="ghost" size="icon" onClick={remove} aria-label={`Delete salary record ${label}`}>
      <Trash2 className="size-4" />
    </Button>
  );
}
