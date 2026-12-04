'use client';
import { useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { post, put } from "../../lib/api";
import Button from "../../components/shared/Button";
import { ChevronLeft, ChevronRight, Save, FileCheck } from "lucide-react";
import Step1Candidate from "./Step1Candidate";
import Step2Employment from "./Step2Employment";
import Step3Compensation from "./Step3Compensation";
import Step4Responsibilities from "./Step4Responsibilities";
import Step5Terms from "./Step5Terms";
import Step6Review from "./Step6Review";

const STEPS = [
  { id: 1, label: "Candidate",        short: "Candidate" },
  { id: 2, label: "Employment",       short: "Employment" },
  { id: 3, label: "Compensation",     short: "Compensation" },
  { id: 4, label: "Responsibilities", short: "Duties" },
  { id: 5, label: "Terms & Policies", short: "Terms" },
  { id: 6, label: "Review",           short: "Review" },
];

const INITIAL = {
  // Step 1
  candidateId: "", candidateName: "", candidateEmail: "", candidatePhone: "",
  candidateAddress: "", candidateCity: "", candidateState: "", candidatePincode: "", candidateCountry: "India",
  // Step 2
  designation: "", designationId: "", department: "", employmentType: "Full-Time",
  offerDate: new Date().toISOString().slice(0,10),
  joiningDate: "", workLocation: "Bengaluru", workMode: "Onsite",
  reportingManager: "", probationPeriod: 3,
  // Step 3
  compensationModel: "Fixed Salary",
  ctcAnnual: "", basicMonthly: "", hraMonthly: "", otherAllowances: "", bonus: "",
  baseSalary: "", commissionOnSales: "", commissionOnCollection: "", targetMonthly: "",
  // Step 4
  responsibilities: [],
  // Step 5
  policyIds: [],
  // Step 6
  templateId: "",
};

export default function CreateOffer() {
  const router = useRouter();
  const sp = useSearchParams();
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    ...INITIAL,
    candidateId: sp.get("candidateId") || "",
  });
  const [offerId, setOfferId] = useState(null);

  const update = useCallback(patch => setData(d => ({ ...d, ...patch })), []);

  const saveMut = useMutation({
    mutationFn: () => offerId ? put(`/offers/${offerId}`, data) : post("/offers", data),
    onSuccess: res => {
      const id = res?._id || offerId;
      setOfferId(id);
      toast.success("Draft saved");
    },
    onError: err => toast.error(err.response?.data?.error?.message || "Save failed"),
  });

  const issueMut = useMutation({
    mutationFn: async () => {
      let id = offerId;
      if (!id) {
        const res = await (offerId ? put(`/offers/${offerId}`, data) : post("/offers", data));
        id = res?._id;
        setOfferId(id);
      } else {
        await put(`/offers/${id}`, data);
      }
      await post(`/offers/${id}/pdf`);
      await post(`/offers/${id}/issue`);
      return id;
    },
    onSuccess: id => {
      toast.success("Offer issued successfully!");
      router.push(`/offers/${id}`);
    },
    onError: err => toast.error(err.response?.data?.error?.message || "Issue failed"),
  });

  const stepProps = { data, update, offerId };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display font-bold text-lg text-gray-900">Create Offer Letter</h1>
            <p className="text-xs text-gray-500 mt-0.5">Step {step} of {STEPS.length} · {STEPS[step-1].label}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon={Save} onClick={() => saveMut.mutate()} loading={saveMut.isPending}>Save Draft</Button>
            <button onClick={() => router.back()} className="text-xs text-gray-500 hover:text-gray-700 ml-2">Cancel</button>
          </div>
        </div>

        {/* Progress stepper */}
        <div className="flex items-center gap-0 mt-5">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1">
              <button
                onClick={() => s.id <= step && setStep(s.id)}
                className={`flex items-center gap-1.5 group ${s.id <= step ? "cursor-pointer" : "cursor-default"}`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 transition-colors ${
                  s.id < step ? "bg-brand-blue text-white" :
                  s.id === step ? "bg-brand-orange text-white ring-2 ring-brand-orange/30" :
                  "bg-gray-100 text-gray-400"
                }`}>
                  {s.id < step ? "✓" : s.id}
                </div>
                <span className={`text-[11px] font-medium hidden sm:block ${
                  s.id === step ? "text-brand-orange" : s.id < step ? "text-brand-blue" : "text-gray-400"
                }`}>{s.short}</span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-2 ${i < step - 1 ? "bg-brand-blue/40" : "bg-gray-200"}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        {step === 1 && <Step1Candidate {...stepProps} />}
        {step === 2 && <Step2Employment {...stepProps} />}
        {step === 3 && <Step3Compensation {...stepProps} />}
        {step === 4 && <Step4Responsibilities {...stepProps} />}
        {step === 5 && <Step5Terms {...stepProps} />}
        {step === 6 && <Step6Review {...stepProps} onIssue={() => issueMut.mutate()} issueLoading={issueMut.isPending} />}
      </div>

      {/* Footer nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex items-center justify-between z-10">
        <Button variant="secondary" icon={ChevronLeft} onClick={() => setStep(s => s - 1)} disabled={step === 1}>Previous</Button>
        <span className="text-xs text-gray-400">{step} / {STEPS.length}</span>
        {step < STEPS.length ? (
          <Button icon={ChevronRight} onClick={() => setStep(s => s + 1)}>Next Step</Button>
        ) : (
          <Button icon={FileCheck} loading={issueMut.isPending} onClick={() => issueMut.mutate()}>Generate &amp; Issue</Button>
        )}
      </div>
    </div>
  );
}
