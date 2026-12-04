'use client';
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { get, post } from "../lib/api";
import { formatDate, inrFormat, timeAgo } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import StatusBadge from "../components/shared/StatusBadge";
import { PageSpinner } from "../components/shared/Spinner";
import Button from "../components/shared/Button";
import { Card, CardHeader, CardBody } from "../components/shared/Card";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Users, FileText, CheckCircle, Clock, XCircle, AlertCircle, Calendar, TrendingUp,
  Briefcase, Award, ArrowRight, Zap, Database,
} from "lucide-react";

const RANGES = ["7d", "30d", "90d", "all"];
const RANGE_LABELS = { "7d": "7 Days", "30d": "30 Days", "90d": "90 Days", "all": "All Time" };

function KpiCard({ icon: Icon, label, value, trend, color, onClick }) {
  const colorMap = {
    orange: { bg: "bg-orange-50", icon: "text-brand-orange", bar: "bg-brand-orange" },
    blue:   { bg: "bg-blue-50",   icon: "text-brand-blue",   bar: "bg-brand-blue" },
    cyan:   { bg: "bg-cyan-50",   icon: "text-brand-cyan",   bar: "bg-brand-cyan" },
    green:  { bg: "bg-green-50",  icon: "text-green-600",    bar: "bg-green-500" },
    red:    { bg: "bg-red-50",    icon: "text-red-600",      bar: "bg-red-500" },
    amber:  { bg: "bg-amber-50",  icon: "text-amber-600",    bar: "bg-amber-500" },
    violet: { bg: "bg-violet-50", icon: "text-violet-600",   bar: "bg-violet-500" },
    gray:   { bg: "bg-gray-50",   icon: "text-gray-500",     bar: "bg-gray-400" },
  };
  const c = colorMap[color] || colorMap.gray;
  return (
    <div
      className="bg-white border border-gray-200 rounded-xl p-5 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all group relative overflow-hidden"
      onClick={onClick}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${c.bar} rounded-l-xl`} />
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center`}>
          <Icon size={18} className={c.icon} />
        </div>
        {trend && (
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
            trend > 0 ? "bg-green-50 text-green-700" : trend < 0 ? "bg-red-50 text-red-700" : "bg-gray-100 text-gray-600"
          }`}>
            {trend > 0 ? "▲" : trend < 0 ? "▼" : "—"} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="font-display font-bold text-3xl text-gray-900 tab-num">{value ?? 0}</div>
      <div className="text-xs text-gray-500 font-medium mt-1">{label}</div>
    </div>
  );
}

function MiniStatCard({ label, value, pct, color }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
      <div>
        <div className="font-display font-bold text-2xl text-gray-900 tab-num">{value}</div>
        <div className="text-xs text-gray-500 font-medium">{label}</div>
      </div>
      <div className="ml-auto">
        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${color}`}>{pct}%</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [range, setRange] = useState("30d");
  const [seeding, setSeeding] = useState(false);

  const { data: summary, isLoading } = useQuery({
    queryKey: ["dashboard-summary", range],
    queryFn: () => get("/dashboard/summary", { range }),
  });
  const { data: recentData } = useQuery({ queryKey: ["dashboard-recent"], queryFn: () => get("/dashboard/recent-offers") });
  const { data: onboardData } = useQuery({ queryKey: ["dashboard-onboard"], queryFn: () => get("/dashboard/upcoming-onboarding") });
  const { data: activitiesData } = useQuery({ queryKey: ["dashboard-activities"], queryFn: () => get("/dashboard/activities") });
  const { data: trendData } = useQuery({ queryKey: ["dashboard-trend"], queryFn: () => get("/dashboard/offer-trend") });

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await post("/admin/seed");
      window.location.reload();
    } catch {}
    setSeeding(false);
  };

  const s = summary || {};

  // Build chart data
  const statusPie = [
    { name: "Accepted", value: s.accepted || 0, fill: "#10B981" },
    { name: "Issued",   value: s.issued   || 0, fill: "#0879D1" },
    { name: "Draft",    value: s.draft    || 0, fill: "#6B7280" },
    { name: "Rejected", value: s.rejected || 0, fill: "#E83224" },
    { name: "Expired",  value: s.expired  || 0, fill: "#F59E0B" },
  ].filter(d => d.value > 0);

  const compPie = [
    { name: "Fixed Salary",       value: s.fixedSalary      || 0, fill: "#FF6900" },
    { name: "Performance-Based",  value: s.performanceBased || 0, fill: "#00BCEB" },
  ].filter(d => d.value > 0);

  if (isLoading) return (
    <div>
      <PageHeader title="HR Dashboard" subtitle={`Loading…`} />
      <PageSpinner />
    </div>
  );

  return (
    <div>
      <PageHeader
        title="HR Dashboard"
        subtitle={`${new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} · SabariyaTech`}
      />

      <div className="p-6 space-y-6">
        {/* Setup banner */}
        {!s.designations && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-4">
            <Database size={20} className="text-amber-600 flex-shrink-0" />
            <div className="flex-1">
              <div className="font-semibold text-amber-800 text-sm">No data found</div>
              <div className="text-xs text-amber-700">Load default designations, policies and template to get started.</div>
            </div>
            <Button variant="primary" size="sm" loading={seeding} onClick={handleSeed} icon={Zap}>
              Load Defaults
            </Button>
          </div>
        )}

        {/* Range filter */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-1 bg-white border border-gray-200 rounded-lg p-1">
            {RANGES.map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  range === r ? "bg-brand-blue text-white" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {RANGE_LABELS[r]}
              </button>
            ))}
          </div>
          <Button variant="primary" size="sm" icon={ArrowRight} onClick={() => router.push("/offers/new")}>
            New Offer
          </Button>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <KpiCard icon={Users}       label="Total Candidates"  value={s.candidates}         color="orange" onClick={() => router.push("/candidates")} />
          <KpiCard icon={FileText}    label="Total Offers"      value={s.offers}             color="blue"   onClick={() => router.push("/offers")} />
          <KpiCard icon={CheckCircle} label="Accepted Offers"   value={s.accepted}           color="green"  onClick={() => router.push("/offers?status=accepted")} />
          <KpiCard icon={TrendingUp}  label="Acceptance Rate"   value={`${s.acceptanceRate}%`} color="cyan"  />
          <KpiCard icon={Clock}       label="Issued Offers"     value={s.issued}             color="blue"   onClick={() => router.push("/offers?status=issued")} />
          <KpiCard icon={FileText}    label="Draft Offers"      value={s.draft}              color="gray"   onClick={() => router.push("/offers?status=draft")} />
          <KpiCard icon={XCircle}     label="Rejected"          value={s.rejected}           color="red"    />
          <KpiCard icon={AlertCircle} label="Expiring Soon"     value={s.expiringSoon}       color="amber"  />
        </div>

        {/* Employment stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MiniStatCard label="Full-Time"        value={s.fullTime  || 0} pct={s.offers ? Math.round((s.fullTime  || 0) / s.offers * 100) : 0} color="bg-blue-50 text-blue-700" />
          <MiniStatCard label="Part-Time"        value={s.partTime  || 0} pct={s.offers ? Math.round((s.partTime  || 0) / s.offers * 100) : 0} color="bg-cyan-50 text-cyan-700" />
          <MiniStatCard label="Fixed Salary"     value={s.fixedSalary || 0} pct={s.offers ? Math.round((s.fixedSalary || 0) / s.offers * 100) : 0} color="bg-orange-50 text-orange-700" />
          <MiniStatCard label="Performance-Based" value={s.performanceBased || 0} pct={s.offers ? Math.round((s.performanceBased || 0) / s.offers * 100) : 0} color="bg-green-50 text-green-700" />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Bar chart – spans 2 cols */}
          <Card className="lg:col-span-2">
            <CardHeader title="Offer Activity" subtitle="Monthly breakdown by status" />
            <CardBody>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={buildBarData(trendData?.items)} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Bar dataKey="created"  name="Created"  fill="#0879D120" stroke="#0879D1" strokeWidth={1.5} radius={[3,3,0,0]} />
                  <Bar dataKey="issued"   name="Issued"   fill="#00BCEB20" stroke="#00BCEB" strokeWidth={1.5} radius={[3,3,0,0]} />
                  <Bar dataKey="accepted" name="Accepted" fill="#10B98120" stroke="#10B981" strokeWidth={1.5} radius={[3,3,0,0]} />
                  <Bar dataKey="rejected" name="Rejected" fill="#E8322420" stroke="#E83224" strokeWidth={1.5} radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          {/* Donut */}
          <Card>
            <CardHeader title="Status Distribution" />
            <CardBody className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={statusPie} cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={2} dataKey="value">
                    {statusPie.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="w-full space-y-1.5 mt-2">
                {statusPie.map(d => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: d.fill }} />
                      <span className="text-gray-600">{d.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900 tab-num">{d.value}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Recent Offers + Onboarding */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Recent offers table */}
          <Card className="lg:col-span-2">
            <CardHeader
              title="Recent Offers"
              subtitle="Latest 10 records"
              action={
                <button className="text-xs font-semibold text-brand-blue hover:underline" onClick={() => router.push("/offers")}>
                  View all →
                </button>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {["Candidate","Job ID","Designation","Type","Joining","Status",""].map(h => (
                      <th key={h} className="text-left text-[10.5px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-2.5">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(recentData?.items || []).map(o => (
                    <tr key={o._id} className="hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => router.push(`/offers/${o._id}`)}>
                      <td className="px-4 py-3 text-[13px] font-medium text-gray-900">{o.candidateName}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-[11.5px] font-semibold text-brand-blue bg-blue-50 px-2 py-0.5 rounded">{o.jobId}</span>
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-gray-700">{o.designation}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${o.compensationModel === "Fixed Salary" ? "bg-orange-50 text-orange-700" : "bg-cyan-50 text-cyan-700"}`}>
                          {o.compensationModel === "Fixed Salary" ? "Fixed" : "Perf."}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-gray-500 tab-num">{formatDate(o.joiningDate, "dd MMM")}</td>
                      <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <ArrowRight size={13} className="text-gray-400 inline" />
                      </td>
                    </tr>
                  ))}
                  {!(recentData?.items?.length) && (
                    <tr><td colSpan={7} className="text-center py-8 text-sm text-gray-400">No offers yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Upcoming onboarding */}
          <Card>
            <CardHeader
              title="Upcoming Onboarding"
              subtitle="Next 30 days"
              action={
                <button className="text-xs font-semibold text-brand-blue hover:underline" onClick={() => router.push("/onboarding")}>
                  View all →
                </button>
              }
            />
            <div className="divide-y divide-gray-50">
              {(onboardData?.items || []).slice(0, 6).map(o => {
                const days = Math.ceil((new Date(o.joiningDate) - new Date()) / (1000 * 86400));
                return (
                  <div key={o._id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 cursor-pointer" onClick={() => router.push(`/offers/${o._id}`)}>
                    <div className="text-center min-w-[36px]">
                      <div className="font-display font-bold text-xl text-gray-900 tab-num leading-none">
                        {new Date(o.joiningDate).getDate()}
                      </div>
                      <div className="text-[9px] font-bold text-gray-400 uppercase tracking-wide">
                        {new Date(o.joiningDate).toLocaleString("en", { month: "short" })}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold text-gray-900 truncate">{o.candidateName}</div>
                      <div className="text-[11px] text-gray-500 truncate">{o.designation}</div>
                    </div>
                    <span className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                      days <= 7 ? "bg-green-50 text-green-700" : days <= 14 ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600"
                    }`}>
                      {days <= 0 ? "Today" : `${days}d`}
                    </span>
                  </div>
                );
              })}
              {!(onboardData?.items?.length) && (
                <div className="text-center py-8 text-sm text-gray-400">No upcoming joinings</div>
              )}
            </div>
          </Card>
        </div>

        {/* Activity feed */}
        {activitiesData?.items?.length > 0 && (
          <Card>
            <CardHeader title="Recent Activity" action={
              <button className="text-xs font-semibold text-brand-blue hover:underline" onClick={() => router.push("/audit-logs")}>View all →</button>
            } />
            <div className="divide-y divide-gray-50">
              {activitiesData.items.slice(0, 5).map(a => (
                <div key={a._id} className="flex items-start gap-3 px-5 py-3">
                  <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Zap size={12} className="text-brand-blue" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] text-gray-800">{a.summary}</div>
                    <div className="text-[11px] text-gray-400">{a.actorName} · {timeAgo(a.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function buildBarData(items = []) {
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const map = {};
  for (const item of items) {
    const key = `${item._id.year}-${String(item._id.month).padStart(2,"0")}`;
    if (!map[key]) map[key] = { month: monthNames[item._id.month - 1], created: 0, issued: 0, accepted: 0, rejected: 0 };
    if (item._id.status === "draft" || item._id.status === "generated") map[key].created += item.count;
    if (item._id.status === "issued")   map[key].issued   += item.count;
    if (item._id.status === "accepted") map[key].accepted += item.count;
    if (item._id.status === "rejected") map[key].rejected += item.count;
  }
  return Object.values(map).slice(-6);
}
