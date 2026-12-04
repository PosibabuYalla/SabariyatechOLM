'use client';
import { useQuery } from "@tanstack/react-query";
import { get } from "../../lib/api";
import Input from "../../components/shared/Input";
import Select from "../../components/shared/Select";

const WORK_MODES = ["Onsite","Remote","Hybrid"];
const LOCATIONS  = ["Bengaluru","Chennai","Hyderabad","Mumbai","Pune","Delhi","Noida","Gurgaon","Other"];

export default function Step2Employment({ data, update }) {
  const { data: designations } = useQuery({
    queryKey: ["designations-list"],
    queryFn: () => get("/designations"),
  });

  const { data: nextJobId } = useQuery({
    queryKey: ["next-job-id", data.designationId],
    queryFn: () => get("/offers/next-job-id", { designationId: data.designationId }),
    enabled: !!data.designationId,
  });

  const handleDesignation = e => {
    const id = e.target.value;
    const des = designations?.items?.find(d => d._id === id);
    update({ designationId: id, designation: des?.title || "", department: des?.department || "" });
  };

  return (
    <div className="max-w-2xl">
      <h2 className="font-display font-bold text-base text-gray-900 mb-1">Employment Details</h2>
      <p className="text-sm text-gray-500 mb-5">Set the job role, dates, and work arrangement.</p>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-700 mb-1">Designation *</label>
          <select value={data.designationId} onChange={handleDesignation}
            className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-brand-blue">
            <option value="">Select designation…</option>
            {designations?.items?.map(d => <option key={d._id} value={d._id}>{d.title}</option>)}
          </select>
        </div>

        <Input label="Department" value={data.department} onChange={e => update({ department: e.target.value })} placeholder="Business Development" />

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Employment Type *</label>
          <div className="flex gap-2">
            {["Full-Time","Part-Time"].map(t => (
              <button key={t} onClick={() => update({ employmentType: t })}
                className={`flex-1 h-9 rounded-lg text-[13px] font-medium border transition-colors ${
                  data.employmentType === t ? "bg-brand-blue text-white border-brand-blue" : "bg-white text-gray-600 border-gray-200 hover:border-brand-blue"
                }`}>{t}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Auto Job ID</label>
          <div className="h-9 px-3 flex items-center bg-gray-50 rounded-lg border border-gray-200">
            <span className="font-mono text-[13px] font-semibold text-brand-blue">{nextJobId?.jobId || "SABA-XXXX-0001"}</span>
          </div>
        </div>

        <Input label="Offer Date *" type="date" value={data.offerDate} onChange={e => update({ offerDate: e.target.value })} />
        <Input label="Joining Date *" type="date" value={data.joiningDate} onChange={e => update({ joiningDate: e.target.value })} />

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Work Location</label>
          <select value={data.workLocation} onChange={e => update({ workLocation: e.target.value })}
            className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-brand-blue">
            {LOCATIONS.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Work Mode</label>
          <div className="flex gap-1.5">
            {WORK_MODES.map(m => (
              <button key={m} onClick={() => update({ workMode: m })}
                className={`flex-1 h-9 rounded-lg text-[12px] font-medium border transition-colors ${
                  data.workMode === m ? "bg-brand-blue text-white border-brand-blue" : "bg-white text-gray-600 border-gray-200 hover:border-brand-blue"
                }`}>{m}</button>
            ))}
          </div>
        </div>

        <Input label="Reporting Manager" value={data.reportingManager} onChange={e => update({ reportingManager: e.target.value })} placeholder="Name of reporting manager" />

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Probation Period (months)</label>
          <input type="number" min="0" max="12" value={data.probationPeriod} onChange={e => update({ probationPeriod: +e.target.value })}
            className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
        </div>
      </div>
    </div>
  );
}
