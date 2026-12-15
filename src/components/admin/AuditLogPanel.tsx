import { History } from 'lucide-react';
import { formatWatDateTime } from '../../services/firebase/opportunityValidation';
import { AdminAuditLogRecord } from '../../types/notification';

interface AuditLogPanelProps {
  logs: AdminAuditLogRecord[];
}

export function AuditLogPanel({ logs }: AuditLogPanelProps) {
  return (
    <section
      aria-labelledby="audit-log-heading"
      className="rounded-3xl border border-[#D7DFEA] bg-white p-6 sm:p-8 shadow-sm shadow-[#1E3A8A]/[0.03]"
    >
      <div className="border-b border-[#D7DFEA] pb-5">
        <h2
          id="audit-log-heading"
          className="font-serif text-xl font-semibold text-[#0F172A]"
        >
          Administrative Audit Log
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          Append-only record of moderation decisions, organisation
          verifications, organiser role changes, and report handling written
          atomically alongside every admin mutation.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#D7DFEA] bg-[#E8EDF4]/70 p-6 text-sm text-[#475569]">
          <div className="flex items-center gap-2.5">
            <History className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
            <span>No administrative audit log entries recorded yet.</span>
          </div>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {logs.map((entry) => (
            <li
              key={entry.id}
              className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9]/85 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-[#B45309]">
                    {entry.action}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#1E3A8A]">
                    {entry.targetCollection}/{entry.targetId}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-[#475569]">
                  {formatWatDateTime(entry.createdAt)}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#0F172A]">{entry.summary}</p>
              <p className="mt-1 font-mono text-xs text-[#475569]">
                Actor UID: {entry.actorUid}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
