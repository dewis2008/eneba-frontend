import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-lg pr-1 text-[1rem] font-bold tracking-[-0.06em] sm:gap-2 sm:text-[1.375rem]" aria-label="Keygrove home">
      <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground sm:size-8">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-[1.125rem] sm:size-6">
          <path d="M6 4.5v15m0-7.5 9-7.5m-9 7.5 9 7.5M13 12h5m-2.5-2.5v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      Keygrove
    </Link>
  );
}
