import { SelectHTMLAttributes } from "react";
import { cn } from "../utils/cn";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export const Select = ({ label, className, children, ...props }: SelectProps) => (
  <label className="block space-y-2">
    {label ? <span className="text-xs uppercase tracking-wide text-fog/70">{label}</span> : null}
    <select
      className={cn(
        "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-mint/50 focus:outline-none",
        className
      )}
      {...props}
    >
      {children}
    </select>
  </label>
);

