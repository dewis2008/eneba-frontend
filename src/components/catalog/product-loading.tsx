export function ProductLoading({ name }: { name: string }) {
  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-bold tracking-tight wide:text-3xl">{name}</h1>
      <p role="status" className="rounded-xl border bg-card p-5 text-muted-foreground">Loading seller offers…</p>
    </section>
  );
}
