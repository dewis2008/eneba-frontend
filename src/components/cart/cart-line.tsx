import { Minus, Plus, Trash2 } from "lucide-react";
import { ProductCover } from "@/components/catalog/product-cover";
import type { CartItem } from "@/lib/api/cart";
import { formatMinorMoney } from "@/lib/money";

type CartLineProps = {
  item: CartItem;
  name?: string;
  image?: string | null;
  seller?: string;
  disabled: boolean;
  onSave: (itemId: number, quantity: number) => void;
  onRemove: (itemId: number) => void;
};

export function CartLine({ item, name, image, seller, disabled, onSave, onRemove }: CartLineProps) {
  const label = name ?? `Offer #${item.offer_id}`;
  return (
    <li className="flex min-w-0 gap-4 bg-[#281068] p-3 sm:gap-5 sm:p-4">
      <ProductCover source={image ?? null} alt={name ? `${name} cover` : ""} className="w-20 self-start sm:w-28" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#d9c9f8]">{seller ? `Sold by ${seller}` : `Offer #${item.offer_id}`}</p>
            <h3 className="mt-2 text-base font-bold [overflow-wrap:anywhere] sm:text-lg">{label}</h3>
          </div>
          <button type="button" disabled={disabled} onClick={() => onRemove(item.id)} aria-label={`Remove ${label}`} className="grid size-10 shrink-0 place-items-center text-[#d6c5f8] hover:text-white disabled:opacity-50">
            <Trash2 size={20} aria-hidden="true" />
          </button>
        </div>
        <p className="text-sm text-[#c5b2eb]">Digital product</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1" role="group" aria-label={`Quantity for ${label}`}>
            <button type="button" disabled={disabled || item.quantity <= 1} aria-label={`Decrease quantity for ${label}`} onClick={() => onSave(item.id, item.quantity - 1)} className="grid size-10 place-items-center hover:text-[#ffdc00] disabled:opacity-40"><Minus size={17} aria-hidden="true" /></button>
            <span className="min-w-8 text-center font-semibold tabular-nums" aria-live="polite">{item.quantity}</span>
            <button type="button" disabled={disabled || item.quantity >= 100} aria-label={`Increase quantity for ${label}`} onClick={() => onSave(item.id, item.quantity + 1)} className="grid size-10 place-items-center hover:text-[#ffdc00] disabled:opacity-40"><Plus size={17} aria-hidden="true" /></button>
          </div>
          <p className="text-lg font-bold tabular-nums">{formatMinorMoney(item.unit_price_minor * item.quantity, item.currency)}</p>
        </div>
      </div>
    </li>
  );
}
