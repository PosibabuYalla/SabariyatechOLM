'use client';
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { get, post } from "../lib/api";
import { formatDate, inrFormat } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import StatusBadge from "../components/shared/StatusBadge";
import Button from "../components/shared/Button";
import { PageSpinner } from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import {
  Plus, Search, FileText, Eye, Download, Edit2, Copy, ArrowRight,
  ChevronLeft, ChevronRight, FileCheck, XCircle,
} from "lucide-react";

const STATUSES = ["draft","generated","issued","accepted","rejected","expired","withdrawn"];

export default function Offers() {
  const router = useRouter();
  const sp = useSearchParams();
  const qc = useQueryClient();
  const [q, setQ] = useState(sp.get("q") || "");
  const [status, setStatus] = useState(sp.get("status") || "");
  const [empType, setEmpType] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["offers", q, status, empType, page],
    queryFn: () => get("/offers", { q, status, employmentType: empType, page, limit: 20 }),
  });

  const pdfMutation = useMutation({
    mutationFn: id => post(`/offers/${id}/pdf`),
    onSuccess: (data) => {
      toast.success("PDF generated");
      if (data?.pdfUrl) window.open(data.pdfUrl, "_blank");
    },
    onError: err => toast.error(err.response?.data?.error?.message || "PDF generation failed"),
  });

  const issueMutation = useMutation({
    mutationFn: id => post(`/offers/${id}/issue`),
    onSuccess: () => { toast.success("Offer issued"); qc.invalidateQueries({ queryKey: ["offers"] }); },
    onError: err => toast.error(err.response?.data?.error?.message || "Issue failed"),
  });

  const items = data?.items || [];

  return (
    <div>
      <PageHeader title="Offers" subtitle={`${data?.total || 0} total offers`}>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative w-56">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }}
              placeholder="Search by name or Job ID…"
              className="w-full h-9 pl-8 pr-3 text-[13px] border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-1 focus:ring-brand-blue placeholder-gray-400" />
          </div>
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
            className="h-9 px-3 text-[13px] border border-gray-200 rounded-lg bg-white focus:outline-none">
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
          <select value={empType} onChange={e => setEmpType(e.target.value)}
            className="h-9 px-3 text-[13px] border border-gray-200 rounded-lg bg-white focus:outline-none">
            <option value="">All Types</option>
            <option>Full-Time</option>
            <option>Part-Time</option>
          </select>
          <Button icon={Plus} onClick={() => router.push("/offers/new")}>New Offer</Button>
        </div>
      </PageHeader>

      <div className="p-6">
        {isLoading ? <PageSpinner /> : items.length === 0 ? (
          <EmptyState icon={FileText} title="No offers found" description="Create your first offer to get started."
            action={<Button icon={Plus} onClick={() => router.push("/offers/new")}>New Offer</Button>} />
        ) : (
          <>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {["Job ID","Candidate","Designation","Emp. Type","Compensation","Offer Date","Joining","Status","Actions"].map(h => (
                      <th key={h} className="text-left text-[10.5px] font-semibold text-gray-500 uppercase tracking-wider px-3 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map(o => (
                    <tr key={o._id} className="hover:bg-gray-50 cursor-pointer" onClick={() => router.push(`/offers/${o._id}`)}>
                      <td className="px-3 py-3">
                        <span className="font-mono text-[11px] font-bold text-brand-blue bg-blue-50 px-1.5 py-0.5 rounded">{o.jobId}</span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-[13px] font-semibold text-gray-900">{o.candidateName}</div>
                        <div className="text-[11px] text-gray-500">{o.candidateEmail}</div>
                      </td>
                      <td className="px-3 py-3 text-[12.5px] text-gray-700">{o.designation}</td>
                      <td className="px-3 py-3">
                        <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                          o.employmentType === "Full-Time" ? "bg-blue-50 text-blue-700" : "bg-cyan-50 text-cyan-700"
                        }`}>{o.employmentType}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                          o.compensationModel === "Fixed Salary" ? "bg-orange-50 text-orange-700" : "bg-teal-50 text-teal-700"
                        }`}>{o.compensationModel === "Fixed Salary" ? "Fixed" : "Perf."}</span>
                      </td>
                      <td className="px-3 py-3 text-[12px] text-gray-500 tab-num">{formatDate(o.offerDate, "dd MMM yy")}</td>
                      <td className="px-3 py-3 text-[12px] text-gray-500 tab-num">{formatDate(o.joiningDate, "dd MMM yy")}</td>
                      <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <button onClick={() => router.push(`/offers/${o._id}`)} className="p-1.5 rounded hover:bg-blue-50 text-gray-400 hover:text-brand-blue"><Eye size={13} /></button>
                          {["draft","generated"].includes(o.status) && (
                            <button onClick={() => router.push(`/offers/${o._id}/edit`)} className="p-1.5 rounded hover:bg-orange-50 text-gray-400 hover:text-brand-orange"><Edit2 size={13} /></button>
                          )}
                          <button onClick={() => pdfMutation.mutate(o._id)} className="p-1.5 rounded hover:bg-green-50 text-gray-400 hover:text-green-600" title="Generate PDF"><Download size={13} /></button>
                          {o.status === "generated" && (
                            <button onClick={() => { if (window.confirm("Issue this offer?")) issueMutation.mutate(o._id); }} className="p-1.5 rounded hover:bg-brand-blue/10 text-gray-400 hover:text-brand-blue" title="Issue Offer"><FileCheck size={13} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data?.pages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-gray-500">Page {data.page} of {data.pages} · {data.total} offers</span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" icon={ChevronLeft} onClick={() => setPage(p => p-1)} disabled={page === 1}>Prev</Button>
                  <Button variant="secondary" size="sm" icon={ChevronRight} onClick={() => setPage(p => p+1)} disabled={page === data.pages}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
