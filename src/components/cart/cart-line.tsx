import { useId, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import type { CartItem } from "@/lib/api/cart";
import { formatMinorMoney } from "@/lib/money";

type CartLineProps = {
  item: CartItem;
  disabled: boolean;
  pendingAction?: "save" | "remove";
  onSave: (itemId: number, quantity: number) => void;
  onRemove: (itemId: number) => void;
};

export function CartLine({ item, disabled, pendingAction, onSave, onRemove }: CartLineProps) {
  const inputId = useId();
  const [error, setError] = useState<string>();
  const label = `Offer #${item.offer_id}`;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("quantity") as HTMLInputElement;
    const quantity = input.valueAsNumber;

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      setError("Enter a whole quantity from 1 to 100.");
      input.focus();
      return;
    }

    setError(undefined);
    if (quantity !== item.quantity) onSave(item.id, quantity);
  }

  return (
    <li className="grid min-w-0 items-center gap-4 rounded-xl border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5">
      <div className="grid min-w-0 gap-1">
        <h3 className="font-bold [overflow-wrap:anywhere]">{label}</h3>
        <p className="text-sm text-muted-foreground">{formatMinorMoney(item.unit_price_minor, item.currency)} each</p>
        <p className="text-lg font-bold tabular-nums">{formatMinorMoney(item.unit_price_minor * item.quantity, item.currency)}</p>
      </div>
      <form method="post" noValidate onSubmit={save} className="flex min-w-0 flex-wrap items-end gap-2">
        <div className="w-full max-w-24">
          <Field
            key={item.quantity}
            id={inputId}
            className="w-full"
            name="quantity"
            type="number"
            inputMode="numeric"
            label="Quantity"
            aria-label={`Quantity for ${label}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            defaultValue={item.quantity}
            min={1}
            max={100}
            step={1}
            required
            disabled={disabled}
            onChange={() => { if (error) setError(undefined); }}
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          pending={pendingAction === "save"}
          disabled={disabled}
          aria-label={`Save quantity for ${label}`}
        >
          {pendingAction === "save" ? "Saving…" : "Save"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          pending={pendingAction === "remove"}
          disabled={disabled}
          aria-label={`Remove ${label}`}
          onClick={() => onRemove(item.id)}
        >
          <Trash2 aria-hidden="true" />
          {pendingAction === "remove" ? "Removing…" : "Remove"}
        </Button>
        {error && <p id={`${inputId}-error`} role="alert" className="basis-full text-sm text-destructive">{error}</p>}
      </form>
    </li>
  );
}
