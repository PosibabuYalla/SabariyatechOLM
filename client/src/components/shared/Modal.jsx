import { X } from "lucide-react";
import { cn } from "../../lib/utils";

export default function Modal({ open, onClose, title, children, size = "md", footer }) {
  if (!open) return null;
  const widths = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl", "2xl": "max-w-6xl" };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className={cn("relative bg-white rounded-xl shadow-2xl w-full flex flex-col max-h-[90vh]", widths[size])}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <h2 className="font-display font-semibold text-[15px] text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={16} />
          </button>
        </div>
        {/* Body */}
        <div className="overflow-y-auto flex-1 p-6">{children}</div>
        {/* Footer */}
        {footer && <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3 flex-shrink-0 bg-gray-50 rounded-b-xl">{footer}</div>}
      </div>
    </div>
  );
}
