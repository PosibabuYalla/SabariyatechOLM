'use client';
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "../lib/api";
import { formatDate } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import Button from "../components/shared/Button";
import { PageSpinner } from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import { Search, Shield, ChevronLeft, ChevronRight } from "lucide-react";

const ACTION_COLORS = {
  created: "bg-green-50 text-green-700",
  updated: "bg-blue-50 text-blue-700",
  deleted: "bg-red-50 text-red-700",
  issued: "bg-purple-50 text-purple-700",
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  withdrawn: "bg-gray-100 text-gray-600",
  generated: "bg-orange-50 text-orange-700",
  login: "bg-indigo-50 text-indigo-700",
};

export default function AuditLogs() {
  const [q, setQ] = useState("");
  const [entityType, setEntityType] = useState("");
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["audit", q, entityType, action, page],
    queryFn: () => get("/audit", { q, entityType, action, page, limit: 30 }),
  });

  const items = data?.items || [];

  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Complete activity trail">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative w-48">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }}
              placeholder="Search summary…"
              className="w-full h-9 pl-7 pr-3 text-[12px] border border-gray-200 rounded-lg bg-gray-50 focus:outline-none" />
          </div>
          <select value={entityType} onChange={e => { setEntityType(e.target.value); setPage(1); }}
            className="h-9 px-3 text-[12px] border border-gray-200 rounded-lg bg-white focus:outline-none">
            <option value="">All Entities</option>
            {["offer","candidate","designation","policy","company","user","template"].map(e=>(
              <option key={e} value={e} className="capitalize">{e}</option>
            ))}
          </select>
          <select value={action} onChange={e => setAction(e.target.value)}
            className="h-9 px-3 text-[12px] border border-gray-200 rounded-lg bg-white focus:outline-none">
            <option value="">All Actions</option>
            {["created","updated","deleted","issued","accepted","rejected","withdrawn","generated","login"].map(a=>(
              <option key={a} value={a} className="capitalize">{a}</option>
            ))}
          </select>
        </div>
      </PageHeader>

      <div className="p-6">
        {isLoading ? <PageSpinner /> : items.length === 0 ? (
          <EmptyState icon={Shield} title="No audit logs" description="Activity will appear here as actions are performed." />
        ) : (
          <>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {["Time","Actor","Action","Entity","Summary"].map(h => (
                      <th key={h} className="text-left text-[10.5px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map(log => (
                    <tr key={log._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-[11.5px] text-gray-500 tab-num whitespace-nowrap">
                        {formatDate(log.createdAt, "dd MMM yy, HH:mm")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-[12.5px] font-semibold text-gray-800">{log.actor?.name || "System"}</div>
                        <div className="text-[10.5px] text-gray-500 capitalize">{log.actor?.role || "—"}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded capitalize ${ACTION_COLORS[log.action] || "bg-gray-100 text-gray-600"}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[11.5px] font-semibold text-gray-700 capitalize">{log.entityType}</span>
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-gray-700 max-w-xs truncate">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data?.pages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-gray-500">Page {data.page} of {data.pages} · {data.total} events</span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" icon={ChevronLeft} onClick={() => setPage(p=>p-1)} disabled={page===1}>Prev</Button>
                  <Button variant="secondary" size="sm" icon={ChevronRight} onClick={() => setPage(p=>p+1)} disabled={page===data.pages}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
