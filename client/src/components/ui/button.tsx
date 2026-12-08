import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold tracking-tight transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/45 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-blue-cobalt text-[#F4F8FE] shadow-sm shadow-[#1D4ED8]/20 hover:brightness-105 hover:shadow-md hover:shadow-[#1D4ED8]/25",
        accent:
          "bg-[#3D7A1E] text-[#F4F8FE] shadow-sm shadow-[#3D7A1E]/25 hover:bg-[#346919] hover:shadow-md",
        destructive:
          "bg-destructive text-[#F4F8FE] shadow-sm hover:bg-destructive/90 focus-visible:ring-destructive/25",
        outline:
          "border border-[#89ADDB] bg-[#B3CCE8]/75 text-[#081224] shadow-xs hover:bg-[#A5C2E4] hover:border-[#2563EB]/55 hover:text-[#1D4ED8]",
        secondary:
          "bg-[#B3CCE8] text-[#081224] border border-[#89ADDB] hover:bg-[#A5C2E4]",
        ghost:
          "text-[#081224]/85 hover:bg-[#B3CCE8]/80 hover:text-[#1D4ED8]",
        link: "text-[#1D4ED8] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3.5",
        sm: "h-9 rounded-lg gap-1.5 px-3.5 has-[>svg]:px-3 text-xs",
        lg: "h-11 rounded-xl px-6 has-[>svg]:px-5",
        icon: "size-10 rounded-xl",
        "icon-sm": "size-9 rounded-lg",
        "icon-lg": "size-11 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
