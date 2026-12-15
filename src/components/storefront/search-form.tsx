import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SearchForm({ inDrawer = false }: { inDrawer?: boolean }) {
  return (
    <form action="/catalog" role="search" aria-label="Catalog" className={inDrawer ? "grid gap-3" : "relative"}>
      <Input
        label="Search games"
        hideLabel={!inDrawer}
        name="q"
        type="search"
        maxLength={255}
        placeholder="Search games and platforms"
        className={inDrawer ? undefined : "pr-12 text-control"}
      />
      <Button
        type="submit"
        variant={inDrawer ? "primary" : "ghost"}
        size={inDrawer ? "default" : "icon"}
        className={inDrawer ? "justify-self-start" : "absolute right-0 top-0 text-muted-foreground"}
        aria-label={inDrawer ? undefined : "Submit game search"}
      >
        <Search aria-hidden="true" />
        {inDrawer && "Search"}
      </Button>
    </form>
  );
}
