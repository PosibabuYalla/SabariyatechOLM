import { clsx } from "clsx";
import { format, formatDistanceToNow } from "date-fns";

export function cn(...inputs) { return clsx(inputs); }

export function formatDate(d, fmt = "dd MMM yyyy") {
  if (!d) return "—";
  try { return format(new Date(d), fmt); } catch { return "—"; }
}

export function timeAgo(d) {
  if (!d) return "";
  try { return formatDistanceToNow(new Date(d), { addSuffix: true }); } catch { return ""; }
}

export function inrFormat(n) {
  if (n == null || n === "" || n === 0) return "₹0";
  return "₹" + Number(n).toLocaleString("en-IN");
}

export function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join("");
}

export function avatarColor(str = "") {
  const colors = ["#FF6900","#0879D1","#E83224","#00BCEB","#8B5CF6","#10B981","#F59E0B","#EC4899","#14B8A6","#6366F1"];
  let hash = 0;
  for (const c of str) hash = (hash * 31 + c.charCodeAt(0)) & 0xFFFFFF;
  return colors[hash % colors.length];
}

export const STATUS_COLORS = {
  draft:     "bg-gray-100 text-gray-700",
  generated: "bg-cyan-100 text-cyan-700",
  issued:    "bg-blue-100 text-blue-700",
  accepted:  "bg-green-100 text-green-700",
  rejected:  "bg-red-100 text-red-700",
  expired:   "bg-amber-100 text-amber-700",
  withdrawn: "bg-purple-100 text-purple-700",
};

export const STATUS_DOT = {
  draft:     "bg-gray-400",
  generated: "bg-cyan-500",
  issued:    "bg-blue-500",
  accepted:  "bg-green-500",
  rejected:  "bg-red-500",
  expired:   "bg-amber-500",
  withdrawn: "bg-purple-500",
};
