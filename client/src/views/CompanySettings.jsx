'use client';
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { get, put } from "../lib/api";
import PageHeader from "../components/shared/PageHeader";
import Button from "../components/shared/Button";
import Input from "../components/shared/Input";
import { Card, CardHeader, CardBody } from "../components/shared/Card";
import { PageSpinner } from "../components/shared/Spinner";
import { Save, Upload, Building } from "lucide-react";
import api from "../lib/api";

export default function CompanySettings() {
  const qc = useQueryClient();
  const [form, setForm] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [sigFile, setSigFile] = useState(null);

  const { data, isLoading } = useQuery({ queryKey: ["company"], queryFn: () => get("/company") });

  useEffect(() => { if (data) setForm({ ...data }); }, [data]);

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload = { ...form };
      if (logoFile) {
        const fd = new FormData(); fd.append("logo", logoFile);
        const res = await api.post("/company/logo", fd);
        payload.logoUrl = res.data.data.logoUrl;
      }
      if (sigFile) {
        const fd = new FormData(); fd.append("signature", sigFile);
        const res = await api.post("/company/signature", fd);
        payload.signatureUrl = res.data.data.signatureUrl;
      }
      return put("/company", payload);
    },
    onSuccess: () => { toast.success("Settings saved"); qc.invalidateQueries({ queryKey: ["company"] }); },
    onError: err => toast.error(err.response?.data?.error?.message || "Save failed"),
  });

  if (isLoading || !form) return <PageSpinner />;

  const f = (key, val) => setForm(p => ({ ...p, [key]: val }));
  const fAddr = (key, val) => setForm(p => ({ ...p, address: { ...p.address, [key]: val } }));

  return (
    <div>
      <PageHeader title="Company Settings" subtitle="Identity, branding and signatory">
        <Button icon={Save} loading={saveMut.isPending} onClick={() => saveMut.mutate()}>Save Changes</Button>
      </PageHeader>

      <div className="p-6 max-w-3xl space-y-5">
        {/* Identity */}
        <Card>
          <CardHeader title="Company Identity" icon={Building} />
          <CardBody>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Company Name *" value={form.companyName||""} onChange={e=>f("companyName",e.target.value)} className="col-span-2" />
              <Input label="Website" value={form.website||""} onChange={e=>f("website",e.target.value)} placeholder="https://sabariyatech.com" className="col-span-2" />
              <Input label="Email" value={form.email||""} onChange={e=>f("email",e.target.value)} placeholder="hr@sabariyatech.com" />
              <Input label="Phone" value={form.phone||""} onChange={e=>f("phone",e.target.value)} placeholder="+91 80 1234 5678" />
            </div>
          </CardBody>
        </Card>

        {/* Address */}
        <Card>
          <CardHeader title="Registered Address" />
          <CardBody>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Street / Line 1 *" value={form.address?.line1||""} onChange={e=>fAddr("line1",e.target.value)} className="col-span-2" />
              <Input label="City *" value={form.address?.city||""} onChange={e=>fAddr("city",e.target.value)} />
              <Input label="State *" value={form.address?.state||""} onChange={e=>fAddr("state",e.target.value)} />
              <Input label="Pincode" value={form.address?.pincode||""} onChange={e=>fAddr("pincode",e.target.value)} />
              <Input label="Country" value={form.address?.country||""} onChange={e=>fAddr("country",e.target.value)} />
            </div>
          </CardBody>
        </Card>

        {/* Signatory */}
        <Card>
          <CardHeader title="Authorized Signatory" />
          <CardBody>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Name *" value={form.signatoryName||""} onChange={e=>f("signatoryName",e.target.value)} placeholder="Ramesh Babu" />
              <Input label="Designation" value={form.signatoryDesignation||""} onChange={e=>f("signatoryDesignation",e.target.value)} placeholder="Founder & CEO" />
            </div>
          </CardBody>
        </Card>

        {/* Logo & Signature uploads */}
        <Card>
          <CardHeader title="Logo &amp; Signature" />
          <CardBody>
            <div className="grid grid-cols-2 gap-6">
              {/* Logo */}
              <div>
                <div className="text-xs font-medium text-gray-700 mb-2">Company Logo</div>
                {form.logoUrl && (
                  <img src={form.logoUrl} alt="Logo" className="h-16 object-contain border border-gray-100 rounded-lg p-2 mb-2 bg-white" />
                )}
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className="flex items-center gap-1.5 h-8 px-3 bg-gray-100 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-200 transition-colors">
                    <Upload size={12} /> Choose file
                  </div>
                  <span className="text-xs text-gray-500">{logoFile?.name || "PNG, SVG recommended"}</span>
                  <input type="file" accept="image/*" className="sr-only" onChange={e=>setLogoFile(e.target.files[0])} />
                </label>
              </div>
              {/* Signature */}
              <div>
                <div className="text-xs font-medium text-gray-700 mb-2">Signatory Signature</div>
                {form.signatureUrl && (
                  <img src={form.signatureUrl} alt="Signature" className="h-16 object-contain border border-gray-100 rounded-lg p-2 mb-2 bg-white" />
                )}
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className="flex items-center gap-1.5 h-8 px-3 bg-gray-100 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-200 transition-colors">
                    <Upload size={12} /> Choose file
                  </div>
                  <span className="text-xs text-gray-500">{sigFile?.name || "PNG with transparent bg"}</span>
                  <input type="file" accept="image/*" className="sr-only" onChange={e=>setSigFile(e.target.files[0])} />
                </label>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Offer settings */}
        <Card>
          <CardHeader title="Offer Letter Settings" />
          <CardBody>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Default Acceptance Days</label>
                <input type="number" value={form.acceptanceDays||7} onChange={e=>f("acceptanceDays",+e.target.value)}
                  className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Footer Note</label>
                <input type="text" value={form.footerNote||""} onChange={e=>f("footerNote",e.target.value)}
                  className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-blue"
                  placeholder="e.g. This is a confidential document." />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
