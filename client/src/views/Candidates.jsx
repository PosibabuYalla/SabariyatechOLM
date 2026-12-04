'use client';
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { get, post, put, del } from "../lib/api";
import { formatDate, initials, avatarColor } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import Button from "../components/shared/Button";
import Input from "../components/shared/Input";
import Select from "../components/shared/Select";
import Modal from "../components/shared/Modal";
import { PageSpinner } from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import { Plus, Search, Users, Eye, Edit2, Trash2, FilePlus, ChevronLeft, ChevronRight } from "lucide-react";

const STATUSES = ["new","screening","interviewed","offered","hired","rejected"];

const EMPTY_FORM = {
  fullName:"", email:"", phone:"", address:"", city:"", state:"", pincode:"", country:"India",
  designation:"", department:"", source:"", experience:"", notes:"", skills:"",
};

export default function Candidates() {
  const router = useRouter();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["candidates", q, status, page],
    queryFn: () => get("/candidates", { q, status, page, limit: 20 }),
  });

  const saveMutation = useMutation({
    mutationFn: d => editId ? put(`/candidates/${editId}`, d) : post("/candidates", d),
    onSuccess: () => { toast.success(editId ? "Candidate updated" : "Candidate added"); qc.invalidateQueries({ queryKey: ["candidates"] }); setModal(null); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: id => del(`/candidates/${id}`),
    onSuccess: () => { toast.success("Candidate removed"); qc.invalidateQueries({ queryKey: ["candidates"] }); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setModal("add"); };
  const openEdit = (c, e) => { e.stopPropagation(); setForm({ ...c, skills: (c.skills||[]).join(", ") }); setEditId(c._id); setModal("edit"); };
  const handleSave = () => {
    const payload = { ...form, skills: form.skills.split(",").map(s => s.trim()).filter(Boolean) };
    saveMutation.mutate(payload);
  };

  const items = data?.items || [];

  return (
    <div>
      <PageHeader title="Candidates" subtitle={`${data?.total || 0} total`}>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative w-56">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }}
              placeholder="Search by name or email…"
              className="w-full h-9 pl-8 pr-3 text-[13px] border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-1 focus:ring-brand-blue placeholder-gray-400" />
          </div>
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
            className="h-9 px-3 text-[13px] border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-brand-blue">
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
          <Button onClick={openAdd} icon={Plus}>Add Candidate</Button>
        </div>
      </PageHeader>

      <div className="p-6">
        {isLoading ? <PageSpinner /> : items.length === 0 ? (
          <EmptyState icon={Users} title="No candidates found" description="Add your first candidate to get started."
            action={<Button onClick={openAdd} icon={Plus}>Add Candidate</Button>} />
        ) : (
          <>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {["Candidate","Contact","Designation","App. Date","Status","Actions"].map(h => (
                      <th key={h} className="text-left text-[10.5px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map(c => (
                    <tr key={c._id} className="hover:bg-gray-50 cursor-pointer" onClick={() => router.push(`/candidates/${c._id}`)}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
                            style={{ backgroundColor: avatarColor(c.fullName) }}>
                            {initials(c.fullName)}
                          </div>
                          <div>
                            <div className="text-[13px] font-semibold text-gray-900">{c.fullName}</div>
                            <div className="text-[11px] text-gray-500">{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-gray-700">{c.phone || "—"}</td>
                      <td className="px-4 py-3 text-[12.5px] text-gray-700">{c.designation || "—"}</td>
                      <td className="px-4 py-3 text-[12px] text-gray-500 tab-num">{formatDate(c.applicationDate)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11.5px] font-semibold capitalize ${
                          c.status === "hired" ? "bg-green-50 text-green-700" : c.status === "offered" ? "bg-blue-50 text-blue-700"
                          : c.status === "rejected" ? "bg-red-50 text-red-700" : "bg-gray-100 text-gray-600"
                        }`}>{c.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                          <button onClick={() => router.push(`/candidates/${c._id}`)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-brand-blue"><Eye size={14} /></button>
                          <button onClick={e => openEdit(c, e)} className="p-1.5 rounded-lg hover:bg-orange-50 text-gray-400 hover:text-brand-orange"><Edit2 size={14} /></button>
                          <button onClick={() => { if (window.confirm("Delete candidate?")) deleteMutation.mutate(c._id); }} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                          <button onClick={() => router.push(`/offers/new?candidateId=${c._id}`)} className="p-1.5 rounded-lg hover:bg-green-50 text-gray-400 hover:text-green-600" title="Create Offer"><FilePlus size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data?.pages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-gray-500">Page {data.page} of {data.pages} · {data.total} records</span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1} icon={ChevronLeft}>Prev</Button>
                  <Button variant="secondary" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === data.pages} icon={ChevronRight}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={editId ? "Edit Candidate" : "Add Candidate"} size="lg"
        footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button onClick={handleSave} loading={saveMutation.isPending}>{editId ? "Save Changes" : "Add Candidate"}</Button></>}>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Full Name *" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} placeholder="Ravi Kumar" className="col-span-2" />
          <Input label="Email Address *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="ravi@example.com" />
          <Input label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
          <Input label="Designation" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} placeholder="Business Development Executive" />
          <Input label="Department" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="Business Development" />
          <Input label="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className="col-span-2" placeholder="123 Main Street" />
          <Input label="City" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Bengaluru" />
          <Input label="State" value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} placeholder="Karnataka" />
          <Input label="Source" value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} placeholder="LinkedIn, Referral…" />
          <Input label="Experience" value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))} placeholder="2 years" />
          <div className="col-span-2 space-y-1">
            <label className="block text-xs font-medium text-gray-700">Skills (comma separated)</label>
            <input value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))} placeholder="React, Node.js"
              className="block w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
          </div>
          <div className="col-span-2 space-y-1">
            <label className="block text-xs font-medium text-gray-700">Internal Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3}
              className="block w-full px-3 py-2 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue resize-none" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
