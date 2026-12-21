import { cn } from "@/lib/cn";

export default function MemberAvatar({
  name,
  url,
  className,
}: {
  name: string;
  url?: string | null;
  className?: string;
}) {
  const base = "shrink-0 rounded-full object-cover";
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={name} className={cn(base, "size-14", className)} />;
  }
  return (
    <div className={cn(base, "flex size-14 items-center justify-center bg-primary text-xl font-bold text-primary-foreground", className)}>
      {name.trim().charAt(0).toUpperCase()}
    </div>
  );
}
