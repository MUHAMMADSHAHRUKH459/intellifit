import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import MemberForm from "@/components/members/MemberForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

export const metadata: Metadata = { title: "New Member" };

export default async function NewMemberPage() {
  const ctx = (await getAppContext())!;
  if (ctx.role === "trainer") redirect("/members");

  const supabase = await createClient();
  const { data: trainers } = await supabase
    .from("staff")
    .select("id, name")
    .eq("role", "trainer")
    .eq("is_active", true)
    .order("name");

  return (
    <>
      <Link href="/members" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Members
      </Link>
      <PageHeader title="New Member" description="Fill in the details and save." />
      <div className="max-w-2xl">
        <MemberForm
          today={todayISO(ctx.timezone)}
          monthlyFee={ctx.monthlyFee}
          ptFee={ctx.ptFee}
          currency={ctx.currency}
          trainers={(trainers ?? []) as { id: string; name: string }[]}
        />
      </div>
    </>
  );
}
