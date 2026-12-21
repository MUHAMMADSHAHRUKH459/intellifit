"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { undoCheckIn } from "@/app/(app)/attendance/actions";
import { Button } from "@/components/ui/Button";

export default function RemoveCheckIn({ attendanceId, name }: { attendanceId: string; name: string }) {
  const router = useRouter();

  async function remove() {
    if (!window.confirm(`Remove today's check-in for ${name}?`)) return;
    const res = await undoCheckIn(attendanceId);
    if (res.error) window.alert(res.error);
    router.refresh();
  }

  return (
    <Button variant="ghost" size="icon" onClick={remove} aria-label={`Remove check-in for ${name}`}>
      <X className="size-4" />
    </Button>
  );
}
