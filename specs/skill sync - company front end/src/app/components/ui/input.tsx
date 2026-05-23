import * as React from "react";

import { cn } from "./utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-12 w-full rounded-lg border-2 border-black bg-white px-4 py-3 text-sm font-medium transition-all outline-none",
        "placeholder:text-gray-400 placeholder:font-medium",
        "hover:border-gray-900 hover:bg-gray-50",
        "focus-visible:ring-4 focus-visible:ring-black/10",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100",
        "file:inline-flex file:h-8 file:border-0 file:bg-transparent file:text-sm file:font-bold",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
