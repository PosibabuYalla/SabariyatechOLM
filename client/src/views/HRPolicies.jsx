'use client';
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { get, post, put, del } from "../lib/api";
import PageHeader from "../components/shared/PageHeader";
import Button from "../components/shared/Button";
import Modal from "../components/shared/Modal";
import Input from "../components/shared/Input";
import { PageSpinner } from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import { Plus, FileText, Edit2, Trash2, ChevronDown, ChevronUp } from "lucide-react";

const CATEGORIES = [
  "probation","working_hours","leave_policy","code_of_conduct","confidentiality",
  "non_compete","notice_period","travel_expenses","benefits","exit_policy",
  "performance_review","remote_work","other",
];

const EMPTY = { title:"", category:"other", description:"", content:"", employmentTypes:[], applicableDesignations:[] };

function PolicyGroup({ category, policies, onEdit, onDelete }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm mb-3">
      <button onClick={() => setOpen(o=>!o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 capitalize">{category.replace(/_/g," ")}</span>
          <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-semibold rounded">{policies.length}</span>
        </div>
        {open ? <ChevronUp size={13} className="text-gray-400" /> : <ChevronDown size={13} className="text-gray-400" />}
      </button>
      {open && (
        <div className="divide-y divide-gray-50 border-t border-gray-100">
          {policies.map(p => (
            <div key={p._id} className="px-4 py-3 flex items-start justify-between hover:bg-gray-50">
              <div className="flex-1 min-w-0 mr-4">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[13px] font-semibold text-gray-900">{p.title}</span>
                  {p.version > 1 && <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">v{p.version}</span>}
                </div>
                {p.description && <p className="text-xs text-gray-500 line-clamp-2">{p.description}</p>}
                {p.employmentTypes?.length > 0 && (
                  <div className="flex gap-1 mt-1.5">
                    {p.employmentTypes.map(t => (
                      <span key={t} className="text-[10px] font-semibold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">{t}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => onEdit(p)} className="p-1.5 rounded hover:bg-orange-50 text-gray-400 hover:text-brand-orange"><Edit2 size={12} /></button>
                <button onClick={() => onDelete(p._id)} className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HRPolicies() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  const { data, isLoading } = useQuery({ queryKey: ["policies"], queryFn: () => get("/policies?limit=100") });

  const saveMut = useMutation({
    mutationFn: d => editId ? put(`/policies/${editId}`, d) : post("/policies", d),
    onSuccess: () => { toast.success(editId ? "Policy updated" : "Policy created"); qc.invalidateQueries({ queryKey: ["policies"] }); setModal(null); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  const deleteMut = useMutation({
    mutationFn: id => del(`/policies/${id}`),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["policies"] }); },
    onError: err => toast.error(err.response?.data?.error?.message || "Cannot delete — may be in use"),
  });

  const openAdd = () => { setForm(EMPTY); setEditId(null); setModal(true); };
  const openEdit = p => { setForm({ ...p }); setEditId(p._id); setModal(true); };
  const toggleEmpType = t => setForm(f => ({ ...f, employmentTypes: f.employmentTypes?.includes(t) ? f.employmentTypes.filter(x=>x!==t) : [...(f.employmentTypes||[]),t] }));

  const items = data?.items || [];
  const grouped = {};
  items.forEach(p => { if(!grouped[p.category]) grouped[p.category]=[]; grouped[p.category].push(p); });
  const categories = CATEGORIES.filter(c => grouped[c]);

  return (
    <div>
      <PageHeader title="HR Policies" subtitle={`${items.length} policies`}>
        <Button icon={Plus} onClick={openAdd}>Add Policy</Button>
      </PageHeader>

      <div className="p-6">
        {isLoading ? <PageSpinner /> : items.length === 0 ? (
          <EmptyState icon={FileText} title="No policies" description="Add HR policies to include in offer letters."
            action={<Button icon={Plus} onClick={openAdd}>Add Policy</Button>} />
        ) : (
          categories.map(cat => (
            <PolicyGroup key={cat} category={cat} policies={grouped[cat]}
              onEdit={openEdit} onDelete={id => { if(window.confirm("Delete policy?")) deleteMut.mutate(id); }} />
          ))
        )}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={editId ? "Edit Policy" : "Add Policy"} size="lg"
        footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button onClick={() => saveMut.mutate(form)} loading={saveMut.isPending}>Save</Button></>}>
        <div className="space-y-4">
          <Input label="Title *" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} placeholder="Policy name" />
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Category *</label>
            <select value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))}
              className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-brand-blue capitalize">
              {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c.replace(/_/g," ")}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={2}
              className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue resize-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Policy Content</label>
            <textarea value={form.content} onChange={e=>setForm(f=>({...f,content:e.target.value}))} rows={5}
              className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue resize-none font-mono" placeholder="Policy text as it appears in the offer letter…" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Applicable Employment Types (empty = all)</label>
            <div className="flex gap-2">
              {["Full-Time","Part-Time"].map(t => (
                <label key={t} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer text-xs font-medium transition-colors ${
                  form.employmentTypes?.includes(t) ? "bg-blue-50 border-brand-blue text-brand-blue" : "bg-white border-gray-200 text-gray-600"
                }`}>
                  <input type="checkbox" className="sr-only" checked={!!form.employmentTypes?.includes(t)} onChange={() => toggleEmpType(t)} />{t}
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
