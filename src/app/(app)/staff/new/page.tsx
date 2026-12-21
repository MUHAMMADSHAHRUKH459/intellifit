import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import StaffForm from "@/components/staff/StaffForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAppContext } from "@/lib/session";
import { todayISO } from "@/lib/utils";

export default async function NewStaffPage() {
  const ctx = (await getAppContext())!;
  const isOwner = ctx.role === "owner";
  return (
    <>
      <Link href="/staff" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Staff
      </Link>
      <PageHeader title="Add Staff" description="Trainer, reception or other staff member." />
      <div className="max-w-2xl">
        {isOwner ? (
          <StaffForm currency={ctx.currency} today={todayISO(ctx.timezone)} />
        ) : (
          <Card className="text-sm text-muted-foreground">Only the owner can add staff.</Card>
        )}
      </div>
    </>
  );
}
