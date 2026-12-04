'use client';
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { get } from "../lib/api";
import { formatDate, initials, avatarColor } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import StatusBadge from "../components/shared/StatusBadge";
import { PageSpinner } from "../components/shared/Spinner";
import Button from "../components/shared/Button";
import { Card, CardHeader, CardBody } from "../components/shared/Card";
import { FilePlus, ArrowLeft, Mail, Phone, MapPin } from "lucide-react";

function LabelValue({ label, value }) {
  return (
    <div>
      <div className="text-xs text-gray-500 font-medium mb-0.5">{label}</div>
      <div className="text-[13px] text-gray-900">{value || "—"}</div>
    </div>
  );
}

export default function CandidateDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { data, isLoading } = useQuery({ queryKey: ["candidate", id], queryFn: () => get(`/candidates/${id}`) });

  if (isLoading) return <PageSpinner />;
  if (!data) return <div className="p-6 text-sm text-gray-500">Candidate not found</div>;

  const c = data;
  const color = avatarColor(c.fullName);

  return (
    <div>
      <PageHeader
        title={c.fullName}
        subtitle={`${c.designation || "No designation"} · ${c.status}`}
      >
        <div className="flex gap-2">
          <Button variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>Back</Button>
          <Button icon={FilePlus} onClick={() => router.push(`/offers/new?candidateId=${id}`)}>Create Offer</Button>
        </div>
      </PageHeader>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Profile card */}
        <Card>
          <CardBody className="flex flex-col items-center text-center pt-8 pb-6">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl mb-3" style={{ backgroundColor: color }}>
              {initials(c.fullName)}
            </div>
            <div className="font-display font-bold text-lg text-gray-900">{c.fullName}</div>
            <div className="text-sm text-gray-500 mt-0.5">{c.designation || "—"}</div>
            <div className="mt-3 inline-flex">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                c.status === "hired" ? "bg-green-100 text-green-700" : c.status === "offered" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
              }`}>{c.status}</span>
            </div>
            <div className="mt-4 w-full space-y-2 text-left">
              <div className="flex items-center gap-2 text-xs text-gray-600"><Mail size={12} className="text-gray-400" />{c.email}</div>
              {c.phone && <div className="flex items-center gap-2 text-xs text-gray-600"><Phone size={12} className="text-gray-400" />{c.phone}</div>}
              {c.city && <div className="flex items-center gap-2 text-xs text-gray-600"><MapPin size={12} className="text-gray-400" />{[c.city, c.state, c.country].filter(Boolean).join(", ")}</div>}
            </div>
          </CardBody>
        </Card>

        {/* Details */}
        <Card className="lg:col-span-2">
          <CardHeader title="Candidate Information" />
          <CardBody>
            <div className="grid grid-cols-2 gap-5">
              <LabelValue label="Full Name"       value={c.fullName} />
              <LabelValue label="Email"           value={c.email} />
              <LabelValue label="Phone"           value={c.phone} />
              <LabelValue label="Designation"     value={c.designation} />
              <LabelValue label="Department"      value={c.department} />
              <LabelValue label="Application Date" value={formatDate(c.applicationDate)} />
              <LabelValue label="Source"          value={c.source} />
              <LabelValue label="Experience"      value={c.experience} />
              <LabelValue label="Address"         value={c.address} />
              <LabelValue label="City, State"     value={[c.city, c.state].filter(Boolean).join(", ")} />
              {c.skills?.length > 0 && (
                <div className="col-span-2">
                  <div className="text-xs text-gray-500 font-medium mb-1.5">Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {c.skills.map(s => <span key={s} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[11px] font-medium rounded">{s}</span>)}
                  </div>
                </div>
              )}
              {c.notes && <div className="col-span-2"><LabelValue label="Notes" value={c.notes} /></div>}
            </div>
          </CardBody>
        </Card>

        {/* Offer history */}
        {c.offers?.length > 0 && (
          <Card className="lg:col-span-3">
            <CardHeader title="Offer History" />
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {["Job ID","Designation","Offer Date","Joining Date","Status"].map(h => (
                      <th key={h} className="text-left text-[10.5px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-2.5">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {c.offers.map(o => (
                    <tr key={o._id} className="hover:bg-gray-50 cursor-pointer" onClick={() => router.push(`/offers/${o._id}`)}>
                      <td className="px-4 py-3"><span className="font-mono text-xs font-semibold text-brand-blue bg-blue-50 px-2 py-0.5 rounded">{o.jobId}</span></td>
                      <td className="px-4 py-3 text-[13px] text-gray-700">{o.designation}</td>
                      <td className="px-4 py-3 text-[12px] text-gray-500 tab-num">{formatDate(o.offerDate)}</td>
                      <td className="px-4 py-3 text-[12px] text-gray-500 tab-num">{formatDate(o.joiningDate)}</td>
                      <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
