import { ButtonHTMLAttributes } from "react";
import { cn } from "../utils/cn";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
}

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-gradient-to-r from-mint to-emerald-300 text-ink hover:from-emerald-300 hover:to-mint shadow-[0_8px_24px_rgba(109,228,198,0.45)]",
  secondary: "bg-white/10 border border-white/15 text-white hover:bg-white/15",
  ghost: "bg-transparent text-fog hover:bg-white/10"
};

export const Button = ({ variant = "primary", className, ...props }: ButtonProps) => (
  <button
    className={cn(
      "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
      variants[variant],
      className
    )}
    {...props}
  />
);

