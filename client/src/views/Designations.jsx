'use client';
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { get, post, put, del } from "../lib/api";
import { inrFormat } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import Button from "../components/shared/Button";
import Modal from "../components/shared/Modal";
import Input from "../components/shared/Input";
import { PageSpinner } from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import { Plus, Briefcase, Edit2, Trash2 } from "lucide-react";

const TABS = ["General","Full-Time","Part-Time","Commission","Responsibilities"];

const EMPTY = {
  title:"", roleCode:"", department:"", level:"",
  ft: { fixedMonthly:0, minCTC:0, maxCTC:0 },
  pt: { fixedMonthly:0 },
  performance: { baseSalary:0, commissionOnSales:0, commissionOnCollection:0, targetMonthly:0 },
  responsibilities: [],
};

function DesignationCard({ d, onEdit, onDelete }) {
  const [tab, setTab] = useState("General");
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-orange to-brand-red flex items-center justify-center text-white font-bold text-sm">
            {d.roleCode || d.title?.slice(0,2).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-gray-900 text-[14px]">{d.title}</div>
            <div className="text-xs text-gray-500">{d.department} · {d.level || "—"}</div>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={() => onEdit(d)} className="p-1.5 rounded hover:bg-orange-50 text-gray-400 hover:text-brand-orange"><Edit2 size={13} /></button>
          <button onClick={() => onDelete(d._id)} className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"><Trash2 size={13} /></button>
        </div>
      </div>

      <div className="border-t border-gray-100 flex">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-[11px] font-medium border-b-2 transition-colors ${
              tab === t ? "border-brand-blue text-brand-blue" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}>{t}</button>
        ))}
      </div>

      <div className="p-4 text-[12.5px] text-gray-700 min-h-[80px]">
        {tab === "General" && (
          <div className="grid grid-cols-2 gap-2">
            <div><span className="text-gray-500">Role Code:</span> <span className="font-mono font-semibold">{d.roleCode}</span></div>
            <div><span className="text-gray-500">Level:</span> {d.level || "—"}</div>
            <div><span className="text-gray-500">Department:</span> {d.department || "—"}</div>
            <div><span className="text-gray-500">Offers:</span> {d.offerCount || 0}</div>
          </div>
        )}
        {tab === "Full-Time" && d.ft && (
          <div className="space-y-1">
            <div><span className="text-gray-500">Monthly Fixed:</span> {inrFormat(d.ft.fixedMonthly)}</div>
            <div><span className="text-gray-500">CTC Range:</span> {inrFormat(d.ft.minCTC)} – {inrFormat(d.ft.maxCTC)}</div>
          </div>
        )}
        {tab === "Part-Time" && d.pt && (
          <div><span className="text-gray-500">Monthly Fixed:</span> {inrFormat(d.pt.fixedMonthly)}</div>
        )}
        {tab === "Commission" && d.performance && (
          <div className="space-y-1">
            <div><span className="text-gray-500">Base Salary:</span> {inrFormat(d.performance.baseSalary)}</div>
            <div><span className="text-gray-500">On Sales:</span> {d.performance.commissionOnSales}%</div>
            <div><span className="text-gray-500">On Collection:</span> {d.performance.commissionOnCollection}%</div>
            <div><span className="text-gray-500">Target:</span> {inrFormat(d.performance.targetMonthly)}</div>
          </div>
        )}
        {tab === "Responsibilities" && (
          d.responsibilities?.length > 0
            ? <ul className="space-y-1">{d.responsibilities.map((r,i) => <li key={i} className="flex gap-1.5"><span className="text-brand-blue">•</span>{r}</li>)}</ul>
            : <span className="text-gray-400">No responsibilities defined.</span>
        )}
      </div>
    </div>
  );
}

export default function Designations() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [respInput, setRespInput] = useState("");

  const { data, isLoading } = useQuery({ queryKey: ["designations"], queryFn: () => get("/designations?limit=50") });

  const saveMut = useMutation({
    mutationFn: d => editId ? put(`/designations/${editId}`, d) : post("/designations", d),
    onSuccess: () => { toast.success(editId ? "Updated" : "Created"); qc.invalidateQueries({ queryKey: ["designations"] }); setModal(null); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  const deleteMut = useMutation({
    mutationFn: id => del(`/designations/${id}`),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["designations"] }); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  const openAdd = () => { setForm(EMPTY); setEditId(null); setModal(true); };
  const openEdit = d => { setForm({ ...d, responsibilities: d.responsibilities || [] }); setEditId(d._id); setModal(true); };
  const addResp = () => { const v = respInput.trim(); if(v){ setForm(f=>({...f,responsibilities:[...(f.responsibilities||[]),v]})); setRespInput(""); } };

  const items = data?.items || [];

  return (
    <div>
      <PageHeader title="Designations" subtitle={`${items.length} designations`}>
        <Button icon={Plus} onClick={openAdd}>Add Designation</Button>
      </PageHeader>

      <div className="p-6">
        {isLoading ? <PageSpinner /> : items.length === 0 ? (
          <EmptyState icon={Briefcase} title="No designations" description="Add designations to generate job IDs."
            action={<Button icon={Plus} onClick={openAdd}>Add Designation</Button>} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map(d => <DesignationCard key={d._id} d={d} onEdit={openEdit} onDelete={id => { if(window.confirm("Delete?")) deleteMut.mutate(id); }} />)}
          </div>
        )}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={editId ? "Edit Designation" : "Add Designation"} size="lg"
        footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button onClick={() => saveMut.mutate(form)} loading={saveMut.isPending}>Save</Button></>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Title *" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} placeholder="Business Development Executive" className="col-span-2" />
            <Input label="Role Code *" value={form.roleCode} onChange={e => setForm(f=>({...f,roleCode:e.target.value.toUpperCase()}))} placeholder="BDE" />
            <Input label="Department" value={form.department} onChange={e => setForm(f=>({...f,department:e.target.value}))} placeholder="Business Development" />
            <Input label="Level" value={form.level} onChange={e => setForm(f=>({...f,level:e.target.value}))} placeholder="Junior / Mid / Senior" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">Full-Time</div>
            <Input label="Monthly Fixed (₹)" type="number" value={form.ft?.fixedMonthly||""} onChange={e=>setForm(f=>({...f,ft:{...f.ft,fixedMonthly:+e.target.value}}))} />
            <Input label="Min CTC (₹)" type="number" value={form.ft?.minCTC||""} onChange={e=>setForm(f=>({...f,ft:{...f.ft,minCTC:+e.target.value}}))} />
            <Input label="Max CTC (₹)" type="number" value={form.ft?.maxCTC||""} onChange={e=>setForm(f=>({...f,ft:{...f.ft,maxCTC:+e.target.value}}))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">Performance</div>
            <Input label="Base Salary (₹)" type="number" value={form.performance?.baseSalary||""} onChange={e=>setForm(f=>({...f,performance:{...f.performance,baseSalary:+e.target.value}}))} />
            <Input label="Commission on Sales (%)" type="number" value={form.performance?.commissionOnSales||""} onChange={e=>setForm(f=>({...f,performance:{...f.performance,commissionOnSales:+e.target.value}}))} />
            <Input label="Commission on Collection (%)" type="number" value={form.performance?.commissionOnCollection||""} onChange={e=>setForm(f=>({...f,performance:{...f.performance,commissionOnCollection:+e.target.value}}))} />
            <Input label="Monthly Target (₹)" type="number" value={form.performance?.targetMonthly||""} onChange={e=>setForm(f=>({...f,performance:{...f.performance,targetMonthly:+e.target.value}}))} />
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Responsibilities</div>
            <div className="flex gap-2 mb-2">
              <input value={respInput} onChange={e=>setRespInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();addResp();}}}
                placeholder="Add responsibility…" className="flex-1 h-8 px-3 text-xs border border-gray-200 rounded-lg focus:outline-none" />
              <button onClick={addResp} className="px-3 h-8 bg-brand-blue text-white rounded-lg text-xs font-medium">Add</button>
            </div>
            <ul className="space-y-1 max-h-32 overflow-y-auto">
              {(form.responsibilities||[]).map((r,i)=>(
                <li key={i} className="flex items-center gap-2 text-xs text-gray-700 group">
                  <span className="text-brand-blue">•</span><span className="flex-1">{r}</span>
                  <button onClick={()=>setForm(f=>({...f,responsibilities:f.responsibilities.filter((_,j)=>j!==i)}))} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"><Trash2 size={11}/></button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  );
}
