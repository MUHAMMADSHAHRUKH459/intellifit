export function FormMessage({ error, notice }: { error?: string | null; notice?: string | null }) {
  if (error) return <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>;
  if (notice) return <p className="rounded-xl bg-success-soft px-4 py-3 text-sm text-success">{notice}</p>;
  return null;
}
