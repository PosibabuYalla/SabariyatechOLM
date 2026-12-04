import { cn } from "../../lib/utils";

export default function Spinner({ size = "md", className }) {
  const s = { sm: "w-4 h-4 border-2", md: "w-7 h-7 border-2", lg: "w-10 h-10 border-3" }[size];
  return (
    <div className={cn("rounded-full border-gray-200 border-t-brand-blue animate-spin", s, className)} />
  );
}

export function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[320px]">
      <Spinner size="lg" />
    </div>
  );
}
