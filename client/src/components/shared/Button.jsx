import { cn } from "../../lib/utils";
import Spinner from "./Spinner";

const variants = {
  primary:  "bg-brand-orange text-white hover:opacity-90",
  secondary:"bg-white border border-gray-200 text-gray-700 hover:bg-gray-50",
  blue:     "bg-brand-blue text-white hover:opacity-90",
  success:  "bg-green-500 text-white hover:bg-green-600",
  danger:   "bg-red-500 text-white hover:bg-red-600",
  ghost:    "text-gray-600 hover:bg-gray-100",
  outline:  "border border-gray-300 text-gray-700 hover:bg-gray-50",
};
const sizes = {
  sm:  "h-7 px-3 text-[12px] rounded-md",
  md:  "h-9 px-4 text-[13px] rounded-lg",
  lg:  "h-10 px-5 text-[14px] rounded-lg",
};

export default function Button({ children, variant = "primary", size = "md", loading, disabled, className, icon: Icon, ...props }) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant], sizes[size], className
      )}
    >
      {loading ? <Spinner size="sm" className="border-t-current" /> : Icon ? <Icon size={14} /> : null}
      {children}
    </button>
  );
}
