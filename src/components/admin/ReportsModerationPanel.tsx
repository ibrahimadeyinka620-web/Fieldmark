import { useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Eye,
  Flag,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getOpportunityDetailPath } from '../../config/navigation';
import {
  deleteContentReport,
  fetchOpportunitySummaryForAdmin,
  moderateOpportunityListing,
  updateReportStatus,
} from '../../services/firebase/admin';
import {
  REPORT_RESOLUTION_MAX_LENGTH,
  validateReportResolutionInput,
} from '../../services/firebase/notificationAndReportValidation';
import { formatFirestoreQueryErrorMessage } from '../../services/firebase/opportunities';
import { formatWatDateTime } from '../../services/firebase/opportunityValidation';
import { ContentReportRecord, ReportStatus } from '../../types/notification';

interface ReportsModerationPanelProps {
  adminUid: string;
  reports: ContentReportRecord[];
  onUpdated: (message: string) => Promise<void>;
}

const REPORT_FILTERS: Array<{ value: 'all' | ReportStatus; label: string }> = [
  { value: 'open', label: 'Open' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'all', label: 'All' },
];

export function ReportsModerationPanel({
  adminUid,
  reports,
  onUpdated,
}: ReportsModerationPanelProps) {
  const [filter, setFilter] = useState<'all' | ReportStatus>('open');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});

  const visible = reports.filter((item) =>
    filter === 'all' ? true : item.status === filter
  );

  const handleStatusChange = async (
    report: ContentReportRecord,
    status: ReportStatus
  ) => {
    const note = notesById[report.id] ?? report.resolutionNote ?? '';
    const validationError = validateReportResolutionInput({
      status,
      resolutionNote: note,
    });
    if (validationError) {
      setErrorById((prev) => ({ ...prev, [report.id]: validationError }));
      return;
    }

    setBusyId(report.id);
    setErrorById((prev) => ({ ...prev, [report.id]: '' }));
    try {
      await updateReportStatus({
        adminUid,
        reportId: report.id,
        status,
        resolutionNote: note,
      });
      await onUpdated(`Report ${report.id} updated to "${status}".`);
    } catch (error) {
      setErrorById((prev) => ({
        ...prev,
        [report.id]: formatFirestoreQueryErrorMessage(
          error,
          'Could not update report status.'
        ),
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleArchiveReportedOpportunity = async (
    report: ContentReportRecord
  ) => {
    setBusyId(report.id);
    setErrorById((prev) => ({ ...prev, [report.id]: '' }));
    try {
      const opp = await fetchOpportunitySummaryForAdmin(report.targetId);
      if (!opp) {
        setErrorById((prev) => ({
          ...prev,
          [report.id]: 'Target opportunity was not found or was already deleted.',
        }));
        return;
      }
      await moderateOpportunityListing({
        adminUid,
        opportunityId: opp.id,
        title: opp.title,
        publicationStatus: 'archived',
      });
      await updateReportStatus({
        adminUid,
        reportId: report.id,
        status: 'resolved',
        resolutionNote:
          (notesById[report.id] ?? report.resolutionNote ?? '').trim() ||
          `Archived offending opportunity "${opp.title}".`,
      });
      await onUpdated(
        `Archived reported opportunity "${opp.title}" and resolved report.`
      );
    } catch (error) {
      setErrorById((prev) => ({
        ...prev,
        [report.id]: formatFirestoreQueryErrorMessage(
          error,
          'Could not archive target opportunity.'
        ),
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReport = async (report: ContentReportRecord) => {
    setBusyId(report.id);
    setErrorById((prev) => ({ ...prev, [report.id]: '' }));
    try {
      await deleteContentReport({
        adminUid,
        reportId: report.id,
      });
      await onUpdated(`Deleted report ${report.id} with audit log entry.`);
    } catch (error) {
      setErrorById((prev) => ({
        ...prev,
        [report.id]: formatFirestoreQueryErrorMessage(
          error,
          'Could not delete report.'
        ),
      }));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      aria-labelledby="reports-moderation-heading"
      className="rounded-3xl border border-[#D7DFEA] bg-white p-6 sm:p-8 shadow-sm shadow-[#1E3A8A]/[0.03]"
    >
      <div className="flex flex-col gap-4 border-b border-[#D7DFEA] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="reports-moderation-heading"
            className="font-serif text-xl font-semibold text-[#0F172A]"
          >
            Content Reports Queue
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Review student-submitted reports for inaccurate, unsafe, or
            expired listings and experiences.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {REPORT_FILTERS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={`inline-flex min-h-[40px] items-center whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                filter === opt.value
                  ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                  : 'border-[#D7DFEA] bg-[#F4F6F9] text-[#0F172A] hover:bg-[#E8EDF4]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#D7DFEA] bg-[#E8EDF4]/70 p-6 text-sm text-[#475569]">
          <div className="flex items-center gap-2.5">
            <Flag className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
            <span>No reports in the {filter} state.</span>
          </div>
        </div>
      ) : (
        <ul className="mt-6 space-y-5">
          {visible.map((report) => {
            const noteValue =
              notesById[report.id] ?? report.resolutionNote ?? '';
            const isBusy = busyId === report.id;
            const errMsg = errorById[report.id];

            return (
              <li
                key={report.id}
                className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9]/85 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7DFEA] pb-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-[#475569]">
                    <span className="font-mono uppercase text-[#B45309]">
                      {report.targetType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">
                      Target ID: {report.targetId}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Status: {report.status}</span>
                  </div>
                  <span className="font-mono tabular-nums text-[#475569]">
                    Filed {formatWatDateTime(report.createdAt)}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#0F172A]">
                  {report.reason}
                </p>

                <p className="mt-2 font-mono text-xs text-[#475569]">
                  Reporter UID: {report.reporterUid}
                </p>

                <div className="mt-4">
                  <label
                    htmlFor={`report-note-${report.id}`}
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
                  >
                    Resolution note (required when marking resolved)
                  </label>
                  <textarea
                    id={`report-note-${report.id}`}
                    rows={2}
                    maxLength={REPORT_RESOLUTION_MAX_LENGTH}
                    value={noteValue}
                    disabled={isBusy}
                    onChange={(event) =>
                      setNotesById((prev) => ({
                        ...prev,
                        [report.id]: event.target.value,
                      }))
                    }
                    placeholder="Record what action was taken or why no change was needed..."
                    className="mt-1.5 w-full rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none transition-colors"
                  />
                </div>

                {errMsg && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[#B45309]">
                    {errMsg}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {report.targetType === 'opportunity' && (
                    <>
                      <Link
                        to={getOpportunityDetailPath(report.targetId)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>Inspect listing</span>
                      </Link>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void handleArchiveReportedOpportunity(report)
                        }
                        className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#B45309]/35 bg-white px-4 py-2 text-xs font-semibold text-[#B45309] hover:bg-[#FFFBEB] disabled:opacity-60 transition-colors"
                      >
                        <Archive className="h-4 w-4" aria-hidden="true" />
                        <span>Archive listing & resolve</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleStatusChange(report, 'reviewed')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#E8EDF4] disabled:opacity-60 transition-colors"
                  >
                    <span>Mark reviewed</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleStatusChange(report, 'resolved')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Mark resolved</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDeleteReport(report)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-medium text-[#475569] hover:border-[#B45309]/35 hover:text-[#B45309] disabled:opacity-60 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete report</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
