'use client';
import { useQuery } from "@tanstack/react-query";
import { get } from "../lib/api";
import { formatDate } from "../lib/utils";
import PageHeader from "../components/shared/PageHeader";
import StatusBadge from "../components/shared/StatusBadge";
import { PageSpinner } from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import { CalendarCheck, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { differenceInDays, parseISO } from "date-fns";

export default function Onboarding() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["onboarding"],
    queryFn: () => get("/offers", { status: "issued,accepted", limit: 100 }),
  });

  const items = (data?.items || [])
    .filter(o => o.joiningDate)
    .map(o => ({ ...o, daysUntil: differenceInDays(parseISO(o.joiningDate), new Date()) }))
    .sort((a,b) => a.daysUntil - b.daysUntil);

  // Group by week
  const today = new Date();
  const thisWeek = items.filter(o => o.daysUntil >= 0 && o.daysUntil <= 6);
  const nextWeek = items.filter(o => o.daysUntil >= 7 && o.daysUntil <= 13);
  const later = items.filter(o => o.daysUntil >= 14);
  const overdue = items.filter(o => o.daysUntil < 0);

  function Group({ title, color, list }) {
    if (!list.length) return null;
    return (
      <div className="mb-6">
        <div className={`flex items-center gap-2 mb-3`}>
          <div className={`text-sm font-bold ${color}`}>{title}</div>
          <div className="text-xs text-gray-400 font-medium">{list.length} joining{list.length!==1?"s":""}</div>
        </div>
        <div className="space-y-2">
          {list.map(o => (
            <div key={o._id} onClick={() => router.push(`/offers/${o._id}`)}
              className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm flex items-center gap-4 hover:border-brand-blue/40 cursor-pointer transition-colors">
              <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center text-white font-bold flex-shrink-0 ${
                o.daysUntil < 0 ? "bg-red-500" : o.daysUntil === 0 ? "bg-green-500" : o.daysUntil <= 6 ? "bg-brand-orange" : "bg-brand-blue"
              }`}>
                <span className="text-lg leading-none">{o.daysUntil < 0 ? "!" : o.daysUntil === 0 ? "🎉" : o.daysUntil}</span>
                <span className="text-[9px] mt-0.5">{o.daysUntil < 0 ? "overdue" : o.daysUntil === 0 ? "today" : "days"}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 text-[13px]">{o.candidateName}</div>
                <div className="text-xs text-gray-500">{o.designation} · {o.employmentType}</div>
                <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                  <Clock size={11} /> Joining {formatDate(o.joiningDate)}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                <StatusBadge status={o.status} />
                <span className="font-mono text-[10.5px] font-semibold text-brand-blue bg-blue-50 px-1.5 py-0.5 rounded">{o.jobId}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Upcoming Onboarding" subtitle="Candidates joining soon" />
      <div className="p-6 max-w-3xl">
        {isLoading ? <PageSpinner /> : items.length === 0 ? (
          <EmptyState icon={CalendarCheck} title="No upcoming onboardings"
            description="Candidates with issued or accepted offers and a joining date will appear here." />
        ) : (
          <>
            <Group title="Today & This Week" color="text-brand-orange" list={thisWeek} />
            <Group title="Next Week" color="text-brand-blue" list={nextWeek} />
            <Group title="Coming Up" color="text-gray-600" list={later} />
            {overdue.length > 0 && <Group title="Overdue / Past Joining Date" color="text-red-500" list={overdue} />}
          </>
        )}
      </div>
    </div>
  );
}
