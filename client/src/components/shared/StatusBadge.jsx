import { cn, STATUS_COLORS, STATUS_DOT } from "../../lib/utils";

export default function StatusBadge({ status, size = "sm" }) {
  const colorClass = STATUS_COLORS[status] || "bg-gray-100 text-gray-700";
  const dotClass   = STATUS_DOT[status]   || "bg-gray-400";
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-semibold rounded-full capitalize",
      size === "sm" ? "px-2.5 py-0.5 text-[11.5px]" : "px-3 py-1 text-[13px]",
      colorClass
    )}>
      <span className={cn("w-1.5 h-1.5 rounded-full", dotClass)} />
      {status}
    </span>
  );
}
