'use client';
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "../../lib/api";
import Input from "../../components/shared/Input";
import { inrFormat } from "../../lib/utils";

export default function Step3Compensation({ data, update }) {
  const isFixed = data.compensationModel === "Fixed Salary";

  const { data: designation } = useQuery({
    queryKey: ["designation-detail", data.designationId],
    queryFn: () => get(`/designations/${data.designationId}`),
    enabled: !!data.designationId,
  });

  // Auto-fill from designation when model/type changes
  useEffect(() => {
    if (!designation) return;
    const block = data.employmentType === "Full-Time" ? designation.ft : designation.pt;
    if (!block) return;
    if (isFixed && block.fixedMonthly) {
      const monthly = block.fixedMonthly;
      const annual = monthly * 12;
      update({
        ctcAnnual: annual,
        basicMonthly: Math.round(monthly * 0.5),
        hraMonthly: Math.round(monthly * 0.2),
        otherAllowances: Math.round(monthly * 0.3),
      });
    } else if (!isFixed && designation.performance) {
      update({
        baseSalary: block.baseSalary || designation.performance.baseSalary || "",
        commissionOnSales: designation.performance.commissionOnSales || "",
        commissionOnCollection: designation.performance.commissionOnCollection || "",
        targetMonthly: designation.performance.targetMonthly || "",
      });
    }
  }, [designation, data.compensationModel, data.employmentType]);

  const ctcCalc = data.ctcAnnual ? inrFormat(data.ctcAnnual) : null;

  return (
    <div className="max-w-2xl">
      <h2 className="font-display font-bold text-base text-gray-900 mb-1">Compensation</h2>
      <p className="text-sm text-gray-500 mb-5">Set the salary structure. Auto-filled from designation defaults.</p>

      {/* Model toggle */}
      <div className="flex gap-2 mb-5">
        {["Fixed Salary","Performance Based"].map(m => (
          <button key={m} onClick={() => update({ compensationModel: m })}
            className={`flex-1 h-10 rounded-lg text-sm font-medium border transition-colors ${
              data.compensationModel === m ? "bg-brand-orange text-white border-brand-orange" : "bg-white text-gray-600 border-gray-200 hover:border-brand-orange"
            }`}>{m}</button>
        ))}
      </div>

      {isFixed ? (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Annual CTC *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
              <input type="number" value={data.ctcAnnual} onChange={e => update({ ctcAnnual: +e.target.value })}
                className="w-full h-9 pl-7 pr-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue"
                placeholder="600000" />
            </div>
            {ctcCalc && <p className="text-xs text-gray-500 mt-1">= {ctcCalc} per year · Monthly: {inrFormat(data.ctcAnnual / 12)}</p>}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Basic (Monthly)", key: "basicMonthly" },
              { label: "HRA (Monthly)", key: "hraMonthly" },
              { label: "Other Allowances", key: "otherAllowances" },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                  <input type="number" value={data[key]} onChange={e => update({ [key]: +e.target.value })}
                    className="w-full h-9 pl-6 pr-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
                </div>
              </div>
            ))}
          </div>

          <div className="max-w-xs">
            <label className="block text-xs font-medium text-gray-700 mb-1">Joining Bonus (optional)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
              <input type="number" value={data.bonus} onChange={e => update({ bonus: +e.target.value })}
                className="w-full h-9 pl-6 pr-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue"
                placeholder="0" />
            </div>
          </div>

          {/* Summary card */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 mt-2">
            <div className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">Compensation Summary</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                ["Annual CTC", inrFormat(data.ctcAnnual)],
                ["Monthly Gross", inrFormat(data.ctcAnnual / 12)],
                ["Basic", inrFormat(data.basicMonthly)],
                ["HRA", inrFormat(data.hraMonthly)],
              ].map(([k,v]) => (
                <div key={k} className="flex justify-between text-xs">
                  <span className="text-gray-500">{k}</span>
                  <span className="font-semibold text-gray-800">{v || "—"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Base Salary (Monthly) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
              <input type="number" value={data.baseSalary} onChange={e => update({ baseSalary: +e.target.value })}
                className="w-full h-9 pl-6 pr-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Monthly Target</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
              <input type="number" value={data.targetMonthly} onChange={e => update({ targetMonthly: +e.target.value })}
                className="w-full h-9 pl-6 pr-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Commission on Sales (%)</label>
            <input type="number" step="0.1" value={data.commissionOnSales} onChange={e => update({ commissionOnSales: +e.target.value })}
              className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Commission on Collection (%)</label>
            <input type="number" step="0.1" value={data.commissionOnCollection} onChange={e => update({ commissionOnCollection: +e.target.value })}
              className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
          </div>
        </div>
      )}
    </div>
  );
}
