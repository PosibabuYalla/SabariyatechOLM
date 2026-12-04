'use client';
import { useQuery } from "@tanstack/react-query";
import { get } from "../../lib/api";
import { PageSpinner } from "../../components/shared/Spinner";
import { CheckCircle, Circle } from "lucide-react";

const CATEGORY_ORDER = [
  "probation","working_hours","leave_policy","code_of_conduct","confidentiality",
  "non_compete","notice_period","travel_expenses","benefits","exit_policy",
  "performance_review","remote_work","other",
];

export default function Step5Terms({ data, update }) {
  const { data: policies, isLoading } = useQuery({
    queryKey: ["policies-resolve", data.designationId, data.employmentType, data.compensationModel],
    queryFn: () => get("/policies/resolve", {
      designationId: data.designationId,
      employmentType: data.employmentType,
      compensationModel: data.compensationModel,
    }),
    enabled: !!(data.designationId && data.employmentType),
  });

  const toggle = id => {
    const ids = data.policyIds || [];
    update({ policyIds: ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id] });
  };

  const selectAll = () => {
    if (!policies) return;
    const all = policies.map(p => p._id);
    update({ policyIds: all });
  };

  if (isLoading) return <PageSpinner />;

  const grouped = {};
  (policies || []).forEach(p => {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  });

  const categories = CATEGORY_ORDER.filter(c => grouped[c]);

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-display font-bold text-base text-gray-900">Terms &amp; Policies</h2>
        {policies?.length > 0 && (
          <button onClick={selectAll} className="text-xs text-brand-blue hover:underline">Select all ({policies.length})</button>
        )}
      </div>
      <p className="text-sm text-gray-500 mb-5">Select the HR policies to include in this offer letter.</p>

      {!policies || policies.length === 0 ? (
        <div className="text-center py-8 text-sm text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          No policies found for the selected designation and employment type.
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map(cat => (
            <div key={cat}>
              <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2 capitalize">
                {cat.replace(/_/g," ")}
              </div>
              <div className="space-y-2">
                {grouped[cat].map(p => {
                  const checked = (data.policyIds || []).includes(p._id);
                  return (
                    <label key={p._id} className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      checked ? "bg-blue-50 border-brand-blue/30" : "bg-white border-gray-100 hover:border-gray-200"
                    }`}>
                      <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(p._id)} />
                      <div className="mt-0.5 flex-shrink-0">
                        {checked ? <CheckCircle size={15} className="text-brand-blue" /> : <Circle size={15} className="text-gray-300" />}
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold text-gray-800">{p.title}</div>
                        {p.description && <div className="text-[11.5px] text-gray-500 mt-0.5 line-clamp-2">{p.description}</div>}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-4">{(data.policyIds || []).length} of {policies?.length || 0} policies selected</p>
    </div>
  );
}
