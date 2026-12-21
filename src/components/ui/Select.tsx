import { useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export function Select({ label, className, id, children, ...props }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          "h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:border-ring focus:outline-2 focus:outline-offset-0 focus:outline-ring/30",
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
