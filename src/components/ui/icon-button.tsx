import type { ComponentPropsWithRef } from "react";

type IconButtonProps = ComponentPropsWithRef<"button"> & {
  "aria-label": string;
  variant?: "ghost" | "outline";
};

export function IconButton({
  children,
  variant = "ghost",
  className = "",
  type = "button",
  ref,
  ...props
}: IconButtonProps) {
  // Shared styles for every icon button.
  const baseStyles =
    "inline-flex size-10 shrink-0 items-center justify-center rounded-control transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50";

  // Visual styles for each button variant.
  const variants = {
    ghost: "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
    outline:
      "border border-line bg-surface text-foreground hover:bg-surface-muted",
  };

  return (
    <button
      ref={ref}
      type={type}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
