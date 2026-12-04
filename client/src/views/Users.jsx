'use client';
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { get, post, put } from "../lib/api";
import { formatDate, initials, avatarColor } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import Button from "../components/shared/Button";
import Input from "../components/shared/Input";
import Modal from "../components/shared/Modal";
import { PageSpinner } from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import { Plus, Users as UsersIcon, Shield, Edit2, Ban, Check } from "lucide-react";
import { useAuthStore } from "../store/auth.store";

const ROLES = ["admin","hr","viewer"];
const ROLE_COLORS = { admin: "bg-red-50 text-red-700", hr: "bg-blue-50 text-blue-700", viewer: "bg-gray-100 text-gray-600" };

const EMPTY = { name:"", email:"", password:"", role:"hr" };

export default function Users() {
  const qc = useQueryClient();
  const { user: me } = useAuthStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  const { data, isLoading } = useQuery({ queryKey: ["users"], queryFn: () => get("/users") });

  const saveMut = useMutation({
    mutationFn: d => editId ? put(`/users/${editId}`, d) : post("/auth/register", d),
    onSuccess: () => { toast.success(editId ? "Updated" : "User invited"); qc.invalidateQueries({ queryKey: ["users"] }); setModal(null); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  const toggleActiveMut = useMutation({
    mutationFn: ({ id, isActive }) => put(`/users/${id}`, { isActive }),
    onSuccess: () => { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["users"] }); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  const openAdd = () => { setForm(EMPTY); setEditId(null); setModal(true); };
  const openEdit = u => { setForm({ name:u.name, email:u.email, role:u.role, password:"" }); setEditId(u._id); setModal(true); };

  const items = data?.items || [];

  return (
    <div>
      <PageHeader title="Users" subtitle={`${items.length} users`}>
        <Button icon={Plus} onClick={openAdd}>Invite User</Button>
      </PageHeader>

      <div className="p-6">
        {isLoading ? <PageSpinner /> : items.length === 0 ? (
          <EmptyState icon={UsersIcon} title="No users" description="Invite team members to access the system."
            action={<Button icon={Plus} onClick={openAdd}>Invite User</Button>} />
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  {["User","Role","Status","Joined","Actions"].map(h=>(
                    <th key={h} className="text-left text-[10.5px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ backgroundColor: avatarColor(u.name) }}>
                          {initials(u.name)}
                        </div>
                        <div>
                          <div className="text-[13px] font-semibold text-gray-900 flex items-center gap-1.5">
                            {u.name}
                            {u._id === me?._id && <span className="text-[9px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded">YOU</span>}
                          </div>
                          <div className="text-[11px] text-gray-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded capitalize ${ROLE_COLORS[u.role] || "bg-gray-100 text-gray-600"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1 text-[11px] font-semibold ${u.isActive ? "text-green-600" : "text-gray-400"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.isActive ? "bg-green-500" : "bg-gray-300"}`} />
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 tab-num">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(u)} className="p-1.5 rounded hover:bg-orange-50 text-gray-400 hover:text-brand-orange" title="Edit"><Edit2 size={13} /></button>
                        {u._id !== me?._id && (
                          <button onClick={() => { if(window.confirm(`${u.isActive?"Deactivate":"Activate"} ${u.name}?`)) toggleActiveMut.mutate({ id:u._id, isActive:!u.isActive }); }}
                            className={`p-1.5 rounded text-gray-400 ${u.isActive ? "hover:bg-red-50 hover:text-red-500" : "hover:bg-green-50 hover:text-green-600"}`}
                            title={u.isActive?"Deactivate":"Activate"}>
                            {u.isActive ? <Ban size={13} /> : <Check size={13} />}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={editId ? "Edit User" : "Invite User"}
        footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button onClick={() => saveMut.mutate(form)} loading={saveMut.isPending}>{editId ? "Save" : "Invite"}</Button></>}>
        <div className="space-y-4">
          <Input label="Full Name *" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="Ramesh Kumar" />
          <Input label="Email *" type="email" value={form.email} onChange={e => setForm(f=>({...f,email:e.target.value}))} placeholder="ramesh@sabariyatech.com" />
          {!editId && <Input label="Password *" type="password" value={form.password} onChange={e => setForm(f=>({...f,password:e.target.value}))} placeholder="Min 8 characters" />}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Role *</label>
            <div className="flex gap-2">
              {ROLES.map(r => (
                <button key={r} onClick={() => setForm(f=>({...f,role:r}))}
                  className={`flex-1 h-9 rounded-lg text-[12px] font-semibold capitalize border transition-colors ${
                    form.role === r ? "bg-brand-blue text-white border-brand-blue" : "bg-white text-gray-600 border-gray-200 hover:border-brand-blue"
                  }`}>{r}</button>
              ))}
            </div>
            <div className="mt-1.5 text-[11px] text-gray-500">
              {form.role === "admin" ? "Full access including user management" : form.role === "hr" ? "Create and manage offers, candidates, designations" : "Read-only access"}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
