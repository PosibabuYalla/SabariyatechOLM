'use client';
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "../../lib/api";
import Input from "../../components/shared/Input";
import { Search, User } from "lucide-react";
import { initials, avatarColor } from "../../lib/utils";

export default function Step1Candidate({ data, update }) {
  const [q, setQ] = useState("");
  const [mode, setMode] = useState(data.candidateId ? "existing" : "new");

  const { data: results, isLoading } = useQuery({
    queryKey: ["cand-search", q],
    queryFn: () => get("/candidates", { q, limit: 8 }),
    enabled: q.length > 1,
  });

  const selectCandidate = c => {
    update({
      candidateId: c._id,
      candidateName: c.fullName,
      candidateEmail: c.email,
      candidatePhone: c.phone || "",
      candidateAddress: c.address || "",
      candidateCity: c.city || "",
      candidateState: c.state || "",
      candidatePincode: c.pincode || "",
      candidateCountry: c.country || "India",
    });
    setQ("");
  };

  return (
    <div className="max-w-2xl">
      <h2 className="font-display font-bold text-base text-gray-900 mb-1">Select Candidate</h2>
      <p className="text-sm text-gray-500 mb-5">Choose an existing candidate or enter details for a new one.</p>

      <div className="flex gap-3 mb-5">
        {["existing","new"].map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              mode === m ? "bg-brand-blue text-white border-brand-blue" : "bg-white text-gray-600 border-gray-200 hover:border-brand-blue"
            }`}>
            {m === "existing" ? "Existing Candidate" : "New Candidate"}
          </button>
        ))}
      </div>

      {mode === "existing" && (
        <div className="space-y-3">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={e => setQ(e.target.value)}
              placeholder="Search by name or email…"
              className="w-full h-10 pl-8 pr-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
          </div>

          {q.length > 1 && (
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
              {isLoading ? (
                <div className="p-3 text-xs text-gray-500">Searching…</div>
              ) : results?.items?.length === 0 ? (
                <div className="p-3 text-xs text-gray-500">No candidates found</div>
              ) : (
                results?.items?.map(c => (
                  <button key={c._id} onClick={() => { selectCandidate(c); setMode("existing"); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 text-left border-b border-gray-50 last:border-0">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ backgroundColor: avatarColor(c.fullName) }}>
                      {initials(c.fullName)}
                    </div>
                    <div>
                      <div className="text-[13px] font-semibold text-gray-900">{c.fullName}</div>
                      <div className="text-xs text-gray-500">{c.email} · {c.designation || "No designation"}</div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {data.candidateId && (
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                style={{ backgroundColor: avatarColor(data.candidateName) }}>
                {initials(data.candidateName)}
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">{data.candidateName}</div>
                <div className="text-xs text-gray-500">{data.candidateEmail}</div>
              </div>
              <button onClick={() => update({ candidateId: "", candidateName: "", candidateEmail: "" })}
                className="ml-auto text-xs text-gray-400 hover:text-red-500">Change</button>
            </div>
          )}
        </div>
      )}

      {mode === "new" && (
        <div className="grid grid-cols-2 gap-4">
          <Input label="Full Name *" value={data.candidateName} onChange={e => update({ candidateName: e.target.value })} placeholder="Ravi Kumar" className="col-span-2" />
          <Input label="Email *" type="email" value={data.candidateEmail} onChange={e => update({ candidateEmail: e.target.value })} placeholder="ravi@example.com" />
          <Input label="Phone" value={data.candidatePhone} onChange={e => update({ candidatePhone: e.target.value })} placeholder="+91 98765 43210" />
          <Input label="Address" value={data.candidateAddress} onChange={e => update({ candidateAddress: e.target.value })} placeholder="123 Main Street" className="col-span-2" />
          <Input label="City" value={data.candidateCity} onChange={e => update({ candidateCity: e.target.value })} placeholder="Bengaluru" />
          <Input label="State" value={data.candidateState} onChange={e => update({ candidateState: e.target.value })} placeholder="Karnataka" />
          <Input label="Pincode" value={data.candidatePincode} onChange={e => update({ candidatePincode: e.target.value })} placeholder="560001" />
          <Input label="Country" value={data.candidateCountry} onChange={e => update({ candidateCountry: e.target.value })} placeholder="India" />
        </div>
      )}
    </div>
  );
}
