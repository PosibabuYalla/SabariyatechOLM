import { cn } from "../../lib/utils";

export function Card({ children, className, onClick }) {
  return (
    <div
      className={cn("bg-white border border-gray-200 rounded-xl shadow-sm", onClick && "cursor-pointer hover:shadow-md hover:-translate-y-px transition-all", className)}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={cn("flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100", className)}>
      <div>
        <h3 className="font-display font-semibold text-[14px] text-gray-900">{title}</h3>
        {subtitle && <p className="text-[11.5px] text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ children, className }) {
  return <div className={cn("p-5", className)}>{children}</div>;
}
