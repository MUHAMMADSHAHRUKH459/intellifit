"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";
import { Input } from "@/components/ui/Input";

/** Updates the URL shortly after typing stops, and the list refreshes by itself. */
export default function MemberSearch({ initialQuery, basePath = "/members" }: { initialQuery: string; basePath?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function onChange(value: string) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const q = value.trim();
      if (q) params.set("q", q);
      else params.delete("q");
      params.delete("page");
      const qs = params.toString();
      router.replace(qs ? `${basePath}?${qs}` : basePath);
    }, 300);
  }

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        defaultValue={initialQuery}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by name, phone or member ID"
        className="pl-10"
        aria-label="Member search"
      />
    </div>
  );
}
