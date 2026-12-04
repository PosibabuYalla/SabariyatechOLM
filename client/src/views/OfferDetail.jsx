'use client';
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { get, post } from "../lib/api";
import { formatDate, inrFormat } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import StatusBadge from "../components/shared/StatusBadge";
import Button from "../components/shared/Button";
import { PageSpinner } from "../components/shared/Spinner";
import { Card, CardHeader, CardBody } from "../components/shared/Card";
import {
  ArrowLeft, Download, Edit2, Copy, FileCheck, XCircle,
  CheckCircle, AlertCircle, User, Briefcase, DollarSign, FileText, Clock,
} from "lucide-react";

function LabelValue({ label, value, mono }) {
  return (
    <div>
      <div className="text-xs text-gray-500 font-medium mb-0.5">{label}</div>
      <div className={`text-[13px] text-gray-900 ${mono ? "font-mono font-semibold" : ""}`}>{value || "—"}</div>
    </div>
  );
}

function TimelineItem({ action, actor, summary, createdAt, isLast }) {
  const dot = {
    issued: "bg-blue-500", accepted: "bg-green-500", rejected: "bg-red-500",
    withdrawn: "bg-gray-500", generated: "bg-orange-500", created: "bg-purple-500", expired: "bg-yellow-500",
  }[action] || "bg-gray-400";
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className={`w-2.5 h-2.5 rounded-full mt-0.5 flex-shrink-0 ${dot}`} />
        {!isLast && <div className="w-px flex-1 bg-gray-100 mt-1" />}
      </div>
      <div className="pb-4">
        <div className="text-[12.5px] font-semibold text-gray-800 capitalize">{action}</div>
        <div className="text-[11px] text-gray-500">{summary}</div>
        <div className="text-[11px] text-gray-400 mt-0.5">{actor?.name} · {formatDate(createdAt, "dd MMM yyyy, HH:mm")}</div>
      </div>
    </div>
  );
}

export default function OfferDetail() {
  const { id } = useParams();
  const router = useRouter();
  const qc = useQueryClient();

  const { data: offer, isLoading } = useQuery({
    queryKey: ["offer", id],
    queryFn: () => get(`/offers/${id}`),
  });

  const { data: auditLogs } = useQuery({
    queryKey: ["offer-audit", id],
    queryFn: () => get("/audit", { entityType: "offer", entityId: id, limit: 20 }),
    enabled: !!id,
  });

  const mutation = (action, msg) => useMutation({
    mutationFn: () => post(`/offers/${id}/${action}`),
    onSuccess: () => { toast.success(msg); qc.invalidateQueries({ queryKey: ["offer", id] }); },
    onError: err => toast.error(err.response?.data?.error?.message || `${action} failed`),
  });

  const issueMut  = useMutation({ mutationFn: () => post(`/offers/${id}/issue`),    onSuccess: () => { toast.success("Offer issued"); qc.invalidateQueries({ queryKey: ["offer", id] }); }, onError: err => toast.error(err.response?.data?.error?.message || "Failed") });
  const acceptMut = useMutation({ mutationFn: () => post(`/offers/${id}/accept`),   onSuccess: () => { toast.success("Offer accepted"); qc.invalidateQueries({ queryKey: ["offer", id] }); }, onError: err => toast.error(err.response?.data?.error?.message || "Failed") });
  const rejectMut = useMutation({ mutationFn: () => post(`/offers/${id}/reject`),   onSuccess: () => { toast.success("Offer rejected"); qc.invalidateQueries({ queryKey: ["offer", id] }); }, onError: err => toast.error(err.response?.data?.error?.message || "Failed") });
  const withdrawMut = useMutation({ mutationFn: () => post(`/offers/${id}/withdraw`), onSuccess: () => { toast.success("Offer withdrawn"); qc.invalidateQueries({ queryKey: ["offer", id] }); }, onError: err => toast.error(err.response?.data?.error?.message || "Failed") });
  const pdfMut = useMutation({
    mutationFn: () => post(`/offers/${id}/pdf`),
    onSuccess: data => { toast.success("PDF ready"); if (data?.pdfUrl) window.open(data.pdfUrl, "_blank"); },
    onError: err => toast.error(err.response?.data?.error?.message || "PDF failed"),
  });
  const reviseMut = useMutation({
    mutationFn: () => post(`/offers/${id}/revise`),
    onSuccess: data => { toast.success("Revision created"); if (data?._id) router.push(`/offers/${data._id}/edit`); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  if (isLoading) return <PageSpinner />;
  if (!offer) return <div className="p-6 text-sm text-gray-500">Offer not found.</div>;

  const o = offer;
  const isFixed = o.compensationModel === "Fixed Salary";
  const logs = auditLogs?.items || [];

  return (
    <div>
      <PageHeader title={o.jobId || "Offer"} subtitle={o.candidateName}>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>Back</Button>
          <StatusBadge status={o.status} />

          {["draft","generated"].includes(o.status) && (
            <Button variant="secondary" icon={Edit2} onClick={() => router.push(`/offers/${id}/edit`)}>Edit</Button>
          )}
          <Button variant="secondary" icon={Download} loading={pdfMut.isPending} onClick={() => pdfMut.mutate()}>Download PDF</Button>
          {o.status === "generated" && (
            <Button icon={FileCheck} loading={issueMut.isPending} onClick={() => { if(window.confirm("Issue this offer to candidate?")) issueMut.mutate(); }}>Issue Offer</Button>
          )}
          {o.status === "issued" && <>
            <Button variant="success" icon={CheckCircle} loading={acceptMut.isPending} onClick={() => { if(window.confirm("Mark as accepted?")) acceptMut.mutate(); }}>Accept</Button>
            <Button variant="danger" icon={XCircle} loading={rejectMut.isPending} onClick={() => { if(window.confirm("Mark as rejected?")) rejectMut.mutate(); }}>Reject</Button>
          </>}
          {["issued","generated"].includes(o.status) && (
            <Button variant="ghost" icon={XCircle} loading={withdrawMut.isPending} onClick={() => { if(window.confirm("Withdraw this offer?")) withdrawMut.mutate(); }}>Withdraw</Button>
          )}
          {["issued","accepted"].includes(o.status) && (
            <Button variant="secondary" icon={Copy} loading={reviseMut.isPending} onClick={() => reviseMut.mutate()}>Revise</Button>
          )}
        </div>
      </PageHeader>

      <div className="p-6 grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Left column */}
        <div className="xl:col-span-2 space-y-4">

          {/* Candidate info */}
          <Card>
            <CardHeader title="Candidate" icon={User} />
            <CardBody>
              <div className="grid grid-cols-2 gap-4">
                <LabelValue label="Full Name" value={o.candidateName} />
                <LabelValue label="Email" value={o.candidateEmail} />
                <LabelValue label="Phone" value={o.candidatePhone} />
                <LabelValue label="Address" value={[o.candidateAddress, o.candidateCity].filter(Boolean).join(", ")} />
              </div>
            </CardBody>
          </Card>

          {/* Employment */}
          <Card>
            <CardHeader title="Employment" icon={Briefcase} />
            <CardBody>
              <div className="grid grid-cols-2 gap-4">
                <LabelValue label="Job ID" value={o.jobId} mono />
                <LabelValue label="Designation" value={o.designation} />
                <LabelValue label="Department" value={o.department} />
                <LabelValue label="Employment Type" value={o.employmentType} />
                <LabelValue label="Offer Date" value={formatDate(o.offerDate)} />
                <LabelValue label="Joining Date" value={formatDate(o.joiningDate)} />
                <LabelValue label="Location" value={o.workLocation} />
                <LabelValue label="Work Mode" value={o.workMode} />
                {o.reportingManager && <LabelValue label="Reporting Manager" value={o.reportingManager} />}
                {o.probationPeriod && <LabelValue label="Probation" value={`${o.probationPeriod} months`} />}
              </div>
            </CardBody>
          </Card>

          {/* Compensation */}
          <Card>
            <CardHeader title="Compensation" icon={DollarSign} />
            <CardBody>
              <div className="grid grid-cols-2 gap-4">
                <LabelValue label="Model" value={o.compensationModel} />
                {isFixed ? <>
                  <LabelValue label="CTC (Annual)" value={inrFormat(o.ctcAnnual)} />
                  <LabelValue label="Basic" value={inrFormat(o.basicMonthly)} />
                  <LabelValue label="HRA" value={inrFormat(o.hraMonthly)} />
                  <LabelValue label="Other Allowances" value={inrFormat(o.otherAllowances)} />
                  {o.bonus && <LabelValue label="Joining Bonus" value={inrFormat(o.bonus)} />}
                </> : <>
                  <LabelValue label="Base (Monthly)" value={inrFormat(o.baseSalary)} />
                  <LabelValue label="Commission on Sales" value={`${o.commissionOnSales}%`} />
                  <LabelValue label="Commission on Collection" value={`${o.commissionOnCollection}%`} />
                  {o.targetMonthly && <LabelValue label="Monthly Target" value={inrFormat(o.targetMonthly)} />}
                </>}
              </div>
            </CardBody>
          </Card>

          {/* Responsibilities */}
          {o.responsibilities?.length > 0 && (
            <Card>
              <CardHeader title="Responsibilities" icon={FileText} />
              <CardBody>
                <ul className="space-y-1.5">
                  {o.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-[13px] text-gray-700">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-blue flex-shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}

          {/* Letter preview */}
          {["generated","issued","accepted","rejected","expired","withdrawn"].includes(o.status) && (
            <Card>
              <CardHeader title="Letter Preview" />
              <CardBody className="p-0">
                <iframe
                  src={`/api/offers/${id}/letter`}
                  className="w-full border-0 rounded-b-xl"
                  style={{ height: "900px" }}
                  title="Offer Letter Preview"
                />
              </CardBody>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Quick stats */}
          <Card>
            <CardHeader title="Offer Summary" />
            <CardBody>
              <div className="space-y-3">
                {[
                  { label: "Job ID", value: o.jobId, mono: true },
                  { label: "Status", value: <StatusBadge status={o.status} /> },
                  { label: "Offer Date", value: formatDate(o.offerDate) },
                  { label: "Joining Date", value: formatDate(o.joiningDate) },
                  { label: "Acceptance Deadline", value: o.acceptanceDeadline ? formatDate(o.acceptanceDeadline) : "—" },
                  { label: "Version", value: o.versionOf ? "Revision" : "Original" },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">{label}</span>
                    <span className={`text-[12.5px] font-medium text-gray-800 ${mono ? "font-mono" : ""}`}>{value}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* Validation */}
          {o.validationResult && (
            <Card>
              <CardHeader title="Completeness Check" icon={AlertCircle} />
              <CardBody>
                {o.validationResult.missing?.length > 0 ? (
                  <div className="space-y-1.5">
                    {o.validationResult.missing.map(m => (
                      <div key={m} className="flex items-center gap-2 text-xs text-red-600">
                        <XCircle size={12} />
                        <span className="capitalize">{m.replace(/_/g," ")}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-green-600">
                    <CheckCircle size={12} /> All required fields are complete
                  </div>
                )}
              </CardBody>
            </Card>
          )}

          {/* Audit timeline */}
          {logs.length > 0 && (
            <Card>
              <CardHeader title="Activity" icon={Clock} />
              <CardBody>
                <div className="space-y-0">
                  {logs.map((log, i) => (
                    <TimelineItem key={log._id} {...log} isLast={i === logs.length - 1} />
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
