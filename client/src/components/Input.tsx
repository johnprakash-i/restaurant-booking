import { InputHTMLAttributes } from "react";
import { cn } from "../utils/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = ({ label, className, ...props }: InputProps) => (
  <label className="block space-y-2">
    {label ? <span className="text-xs uppercase tracking-wide text-fog/70">{label}</span> : null}
    <input
      className={cn(
        "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-fog/40 focus:border-mint/50 focus:outline-none",
        className
      )}
      {...props}
    />
  </label>
);

