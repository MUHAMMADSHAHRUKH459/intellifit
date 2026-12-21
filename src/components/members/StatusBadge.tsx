import { Badge } from "@/components/ui/Badge";
import type { MemberStatus } from "@/types";

const config: Record<
  MemberStatus,
  { label: string; tone: "success" | "warning" | "danger" }
> = {
  active: { label: "Active", tone: "success" },
  due: { label: "Due", tone: "warning" },
  expired: { label: "Expired", tone: "danger" },
};

export function StatusBadge({ status }: { status: MemberStatus }) {
  const { label, tone } = config[status];
  return <Badge tone={tone}>{label}</Badge>;
}
