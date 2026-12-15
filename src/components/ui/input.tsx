import { useId, type ComponentProps } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type InputProps = ComponentProps<"input"> & {
  label: string;
  hideLabel?: boolean;
  error?: string;
  containerClassName?: string;
};

export function Input({
  label,
  hideLabel,
  error,
  id,
  className,
  containerClassName,
  "aria-describedby": description,
  "aria-invalid": invalid,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = error && `${inputId}-error`;

  return (
    <div className={cn("min-w-0", containerClassName)}>
      <label htmlFor={inputId} className={hideLabel ? "sr-only" : "mb-2 block text-control"}>
        {label}
      </label>
      <input
        {...props}
        id={inputId}
        aria-invalid={error ? true : invalid}
        aria-describedby={[description, errorId].filter(Boolean).join(" ") || undefined}
        className={cn(
          "min-h-[var(--target-size)] w-full rounded-lg border border-input bg-background px-3 text-body text-foreground transition-colors placeholder:text-muted-foreground focus:border-ring disabled:cursor-not-allowed disabled:border-dashed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive",
          className,
        )}
      />
      {error && (
        <p id={errorId} className="mt-2 flex items-start gap-2 text-meta text-destructive">
          <CircleAlert aria-hidden className="mt-px size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
