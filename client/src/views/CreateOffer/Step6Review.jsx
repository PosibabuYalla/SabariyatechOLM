'use client';
import { useQuery } from "@tanstack/react-query";
import { get } from "../../lib/api";
import { formatDate, inrFormat } from "../../lib/utils";
import Button from "../../components/shared/Button";
import StatusBadge from "../../components/shared/StatusBadge";
import { FileCheck, Save, CheckCircle, XCircle, AlertCircle } from "lucide-react";

function Section({ title, children }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{title}</div>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function LV({ label, value }) {
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-[13px] font-semibold text-gray-800 mt-0.5">{value || "—"}</div>
    </div>
  );
}

export default function Step6Review({ data, offerId, onIssue, issueLoading }) {
  const isFixed = data.compensationModel === "Fixed Salary";

  const { data: validation } = useQuery({
    queryKey: ["offer-validate", offerId],
    queryFn: () => get(`/offers/${offerId}/validate`),
    enabled: !!offerId,
  });

  const missing = validation?.missing || [];
  const isReady = missing.length === 0;

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-base text-gray-900">Review &amp; Issue</h2>
          <p className="text-sm text-gray-500 mt-0.5">Review all details before generating and issuing the offer letter.</p>
        </div>
        <Button icon={FileCheck} loading={issueLoading} onClick={onIssue} variant={isReady ? "primary" : "secondary"}>
          Generate &amp; Issue
        </Button>
      </div>

      {/* Completeness */}
      <div className={`p-4 rounded-xl border flex items-start gap-3 ${
        isReady ? "bg-green-50 border-green-200" : "bg-yellow-50 border-yellow-200"
      }`}>
        {isReady
          ? <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
          : <AlertCircle size={16} className="text-yellow-500 mt-0.5 flex-shrink-0" />}
        <div>
          <div className={`text-sm font-semibold ${isReady ? "text-green-800" : "text-yellow-800"}`}>
            {isReady ? "Offer is ready to issue" : `${missing.length} field(s) need attention`}
          </div>
          {missing.length > 0 && (
            <ul className="mt-1 space-y-0.5">
              {missing.map(m => (
                <li key={m} className="text-xs text-yellow-700 flex items-center gap-1">
                  <XCircle size={10} /> <span className="capitalize">{m.replace(/_/g," ")}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Section title="Candidate">
        <LV label="Name" value={data.candidateName} />
        <LV label="Email" value={data.candidateEmail} />
        <LV label="Phone" value={data.candidatePhone} />
        <LV label="City" value={data.candidateCity} />
      </Section>

      <Section title="Employment">
        <LV label="Designation" value={data.designation} />
        <LV label="Department" value={data.department} />
        <LV label="Employment Type" value={data.employmentType} />
        <LV label="Work Mode" value={data.workMode} />
        <LV label="Offer Date" value={formatDate(data.offerDate)} />
        <LV label="Joining Date" value={formatDate(data.joiningDate)} />
        <LV label="Location" value={data.workLocation} />
        <LV label="Probation" value={data.probationPeriod ? `${data.probationPeriod} months` : "—"} />
      </Section>

      <Section title="Compensation">
        <LV label="Model" value={data.compensationModel} />
        {isFixed ? <>
          <LV label="Annual CTC" value={inrFormat(data.ctcAnnual)} />
          <LV label="Basic (Monthly)" value={inrFormat(data.basicMonthly)} />
          <LV label="HRA (Monthly)" value={inrFormat(data.hraMonthly)} />
          {data.bonus ? <LV label="Joining Bonus" value={inrFormat(data.bonus)} /> : null}
        </> : <>
          <LV label="Base Salary" value={inrFormat(data.baseSalary)} />
          <LV label="Commission (Sales)" value={data.commissionOnSales ? `${data.commissionOnSales}%` : "—"} />
          <LV label="Commission (Collection)" value={data.commissionOnCollection ? `${data.commissionOnCollection}%` : "—"} />
          <LV label="Monthly Target" value={inrFormat(data.targetMonthly)} />
        </>}
      </Section>

      {data.responsibilities?.length > 0 && (
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Responsibilities ({data.responsibilities.length})</div>
          <ul className="space-y-1">
            {data.responsibilities.map((r,i) => (
              <li key={i} className="flex items-start gap-2 text-[12.5px] text-gray-700">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-blue flex-shrink-0" />{r}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Policies</div>
        <div className="text-sm text-gray-700">{(data.policyIds || []).length} HR policies selected</div>
      </div>
    </div>
  );
}
