'use client';
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "../../lib/api";
import { Plus, Trash2, RefreshCw } from "lucide-react";

export default function Step4Responsibilities({ data, update }) {
  const [input, setInput] = useState("");

  const { data: designation } = useQuery({
    queryKey: ["designation-detail", data.designationId],
    queryFn: () => get(`/designations/${data.designationId}`),
    enabled: !!data.designationId,
  });

  const loadFromDesignation = () => {
    if (designation?.responsibilities?.length) {
      update({ responsibilities: [...designation.responsibilities] });
    }
  };

  const add = () => {
    const v = input.trim();
    if (v) { update({ responsibilities: [...(data.responsibilities || []), v] }); setInput(""); }
  };

  const remove = i => {
    const arr = [...(data.responsibilities || [])];
    arr.splice(i, 1);
    update({ responsibilities: arr });
  };

  const handleKey = e => { if (e.key === "Enter") { e.preventDefault(); add(); } };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-display font-bold text-base text-gray-900">Responsibilities</h2>
        {designation?.responsibilities?.length > 0 && (
          <button onClick={loadFromDesignation}
            className="flex items-center gap-1.5 text-xs text-brand-blue hover:underline">
            <RefreshCw size={11} /> Load from designation
          </button>
        )}
      </div>
      <p className="text-sm text-gray-500 mb-5">List the key responsibilities for this role.</p>

      <div className="flex gap-2 mb-4">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
          placeholder="Enter a responsibility and press Enter or click Add…"
          className="flex-1 h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
        <button onClick={add} disabled={!input.trim()}
          className="h-9 px-3 bg-brand-blue text-white rounded-lg text-sm font-medium flex items-center gap-1.5 hover:bg-brand-blue/90 disabled:opacity-40">
          <Plus size={13} /> Add
        </button>
      </div>

      {data.responsibilities?.length > 0 ? (
        <ul className="space-y-2">
          {data.responsibilities.map((r, i) => (
            <li key={i} className="flex items-start gap-3 p-3 bg-white border border-gray-100 rounded-lg shadow-sm group">
              <span className="mt-0.5 w-5 h-5 rounded-full bg-brand-blue/10 text-brand-blue text-[11px] font-bold flex items-center justify-center flex-shrink-0">{i+1}</span>
              <span className="text-[13px] text-gray-800 flex-1">{r}</span>
              <button onClick={() => remove(i)} className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500">
                <Trash2 size={13} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center py-8 text-sm text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          No responsibilities added yet. Add some above or load from the designation.
        </div>
      )}
    </div>
  );
}
