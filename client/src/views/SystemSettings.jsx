'use client';
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { get, post } from "../lib/api";
import PageHeader from "../components/shared/PageHeader";
import Button from "../components/shared/Button";
import { Card, CardHeader, CardBody } from "../components/shared/Card";
import { PageSpinner } from "../components/shared/Spinner";
import { Database, FileCode, RefreshCw, AlertTriangle, Check } from "lucide-react";

export default function SystemSettings() {
  const qc = useQueryClient();
  const [seedConfirm, setSeedConfirm] = useState(false);

  const { data: templates } = useQuery({ queryKey: ["templates"], queryFn: () => get("/templates") });

  const seedMut = useMutation({
    mutationFn: () => post("/admin/seed"),
    onSuccess: () => { toast.success("Seed data loaded successfully"); setSeedConfirm(false); qc.invalidateQueries(); },
    onError: err => toast.error(err.response?.data?.error?.message || "Seed failed"),
  });

  const activeMut = useMutation({
    mutationFn: id => post(`/templates/${id}/activate`),
    onSuccess: () => { toast.success("Template activated"); qc.invalidateQueries({ queryKey: ["templates"] }); },
    onError: err => toast.error(err.response?.data?.error?.message || "Failed"),
  });

  const tmplItems = templates?.items || [];

  return (
    <div>
      <PageHeader title="System Settings" subtitle="Seed data, templates and system operations" />

      <div className="p-6 max-w-3xl space-y-5">
        {/* Seed data */}
        <Card>
          <CardHeader title="Seed Data" icon={Database} />
          <CardBody>
            <p className="text-sm text-gray-600 mb-4">
              Load the default seed data: 8 designations, 11 HR policies, company settings, and a default offer template. This is safe to run multiple times (upsert-based).
            </p>
            {!seedConfirm ? (
              <Button variant="secondary" icon={Database} onClick={() => setSeedConfirm(true)}>Load Seed Data</Button>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle size={16} className="text-yellow-600 flex-shrink-0" />
                <p className="text-sm text-yellow-800 flex-1">This will upsert default data. Existing records with same IDs will be overwritten. Continue?</p>
                <div className="flex gap-2 flex-shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => setSeedConfirm(false)}>Cancel</Button>
                  <Button size="sm" icon={Check} loading={seedMut.isPending} onClick={() => seedMut.mutate()}>Confirm</Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Templates */}
        <Card>
          <CardHeader title="Offer Letter Templates" icon={FileCode} />
          <CardBody>
            <p className="text-sm text-gray-600 mb-4">Manage offer letter templates. The active template is used for all new offer letters.</p>
            {tmplItems.length === 0 ? (
              <p className="text-sm text-gray-400">No templates found. Run seed data to load the default template.</p>
            ) : (
              <div className="space-y-2">
                {tmplItems.map(t => (
                  <div key={t._id} className={`flex items-center justify-between p-3 rounded-lg border ${t.isActive ? "bg-green-50 border-green-200" : "bg-white border-gray-100"}`}>
                    <div>
                      <div className="text-[13px] font-semibold text-gray-900 flex items-center gap-2">
                        {t.name}
                        {t.isActive && <span className="text-[10px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded">ACTIVE</span>}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Accepts {t.acceptanceDays} days · {t.signatureLayout} signature
                      </div>
                    </div>
                    {!t.isActive && (
                      <Button variant="secondary" size="sm" icon={Check} onClick={() => activeMut.mutate(t._id)}>Set Active</Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* System info */}
        <Card>
          <CardHeader title="System Info" icon={RefreshCw} />
          <CardBody>
            <div className="space-y-2 text-[12.5px]">
              {[
                ["Application", "SabariyaTech OLM v1.0"],
                ["Stack", "MERN (MongoDB · Express · React · Node.js)"],
                ["Auth", "JWT (15m access + 7d refresh in httpOnly cookie)"],
                ["PDF Engine", "Puppeteer — server-side A4 generation"],
              ].map(([k,v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b border-gray-50 last:border-0">
                  <span className="text-gray-500">{k}</span>
                  <span className="font-medium text-gray-800">{v}</span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
