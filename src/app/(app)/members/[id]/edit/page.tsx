import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import MemberForm from "@/components/members/MemberForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { photoUrl } from "@/lib/member-photo";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

export const metadata: Metadata = { title: "Edit Member" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ctx = (await getAppContext())!;
  if (ctx.role === "trainer") redirect(`/members/${id}`);

  const supabase = await createClient();
  const [memberRes, trainersRes] = await Promise.all([
    supabase
      .from("members")
      .select("id, name, father_name, phone, join_date, has_pt, trainer_id, photo_url")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("staff").select("id, name").eq("role", "trainer").eq("is_active", true).order("name"),
  ]);

  if (!memberRes.data) notFound();
  const { photo_url, ...member } = memberRes.data;
  const currentPhoto = await photoUrl(supabase, photo_url);

  return (
    <>
      <Link href={`/members/${id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to profile
      </Link>
      <PageHeader title="Edit Member" description="Update details, plan or trainer." />
      <div className="max-w-2xl">
        <MemberForm
          today={todayISO(ctx.timezone)}
          monthlyFee={ctx.monthlyFee}
          ptFee={ctx.ptFee}
          currency={ctx.currency}
          trainers={(trainersRes.data ?? []) as { id: string; name: string }[]}
          initial={member}
          photoUrl={currentPhoto}
        />
      </div>
    </>
  );
}
