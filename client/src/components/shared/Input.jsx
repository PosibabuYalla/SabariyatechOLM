import { cn } from "../../lib/utils";
import { forwardRef } from "react";

const Input = forwardRef(({ label, error, className, ...props }, ref) => (
  <div className="space-y-1">
    {label && <label className="block text-xs font-medium text-gray-700">{label}</label>}
    <input
      ref={ref}
      {...props}
      className={cn(
        "block w-full h-9 px-3 text-[13px] border rounded-lg bg-white placeholder-gray-400 focus:outline-none focus:ring-1 transition-colors",
        error ? "border-red-400 focus:ring-red-400" : "border-gray-200 focus:ring-brand-blue focus:border-brand-blue",
        className
      )}
    />
    {error && <p className="text-[11px] text-red-500">{error}</p>}
  </div>
));
Input.displayName = "Input";
export default Input;
