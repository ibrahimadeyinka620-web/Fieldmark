import { useState } from 'react';
import { CheckCircle2, FileText, RotateCcw, XCircle } from 'lucide-react';
import { moderateExperienceSubmission } from '../../services/firebase/admin';
import { formatFirestoreQueryErrorMessage } from '../../services/firebase/opportunities';
import {
  EXPERIENCE_REVIEW_NOTE_MAX_LENGTH,
  validateAdminExperienceDecision,
} from '../../services/firebase/notificationAndReportValidation';
import {
  formatWatDateTime,
  getCategoryTitle,
} from '../../services/firebase/opportunityValidation';
import {
  ExperienceReviewStatus,
  ExperienceSubmissionRecord,
} from '../../types/participation';

interface ExperienceModerationPanelProps {
  adminUid: string;
  experiences: ExperienceSubmissionRecord[];
  onModerated: (message: string) => Promise<void>;
}

const FILTER_OPTIONS: Array<{
  value: 'all' | ExperienceReviewStatus;
  label: string;
}> = [
  { value: 'pending', label: 'Pending Review' },
  { value: 'changes_requested', label: 'Changes Requested' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
];

export function ExperienceModerationPanel({
  adminUid,
  experiences,
  onModerated,
}: ExperienceModerationPanelProps) {
  const [statusFilter, setStatusFilter] = useState<
    'all' | ExperienceReviewStatus
  >('pending');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});

  const visible = experiences.filter((item) =>
    statusFilter === 'all' ? true : item.reviewStatus === statusFilter
  );

  const handleDecision = async (
    exp: ExperienceSubmissionRecord,
    decision: 'approved' | 'rejected' | 'changes_requested'
  ) => {
    const note = notesById[exp.id] ?? exp.reviewNote ?? '';
    const validationError = validateAdminExperienceDecision({
      decision,
      reviewNote: note,
    });
    if (validationError) {
      setErrorById((prev) => ({ ...prev, [exp.id]: validationError }));
      return;
    }

    setBusyId(exp.id);
    setErrorById((prev) => ({ ...prev, [exp.id]: '' }));
    try {
      await moderateExperienceSubmission({
        adminUid,
        experienceId: exp.id,
        title: exp.title,
        decision,
        reviewNote: note,
      });
      await onModerated(
        `Experience "${exp.title}" marked as ${decision.replace('_', ' ')}.`
      );
    } catch (error) {
      setErrorById((prev) => ({
        ...prev,
        [exp.id]: formatFirestoreQueryErrorMessage(
          error,
          'Could not update experience status.'
        ),
      }));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      aria-labelledby="exp-moderation-heading"
      className="rounded-3xl border border-[#D7DFEA] bg-white p-6 sm:p-8 shadow-sm shadow-[#1E3A8A]/[0.03]"
    >
      <div className="flex flex-col gap-4 border-b border-[#D7DFEA] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="exp-moderation-heading"
            className="font-serif text-xl font-semibold text-[#0F172A]"
          >
            Student Experience Moderation Queue
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Submissions stay private until approved. Decisions record an audit
            entry and notify the author according to their preferences.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`inline-flex min-h-[40px] items-center whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                statusFilter === opt.value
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
            <FileText className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
            <span>
              No experience submissions match the{' '}
              <strong className="text-[#0F172A]">{statusFilter.replace('_', ' ')}</strong> filter.
            </span>
          </div>
        </div>
      ) : (
        <ul className="mt-6 space-y-5">
          {visible.map((exp) => {
            const noteValue = notesById[exp.id] ?? exp.reviewNote ?? '';
            const isBusy = busyId === exp.id;
            const errMsg = errorById[exp.id];

            return (
              <li
                key={exp.id}
                className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9]/85 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7DFEA] pb-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-[#475569]">
                    <span className="font-mono text-[#B45309]">
                      {getCategoryTitle(exp.category)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">
                      Status: {exp.reviewStatus}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">
                      Author UID: {exp.authorUid}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-[#475569]">
                    Updated {formatWatDateTime(exp.updatedAt)}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-lg font-semibold text-[#0F172A]">
                  {exp.title}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
                  {exp.description}
                </p>

                <div className="mt-4">
                  <label
                    htmlFor={`exp-note-${exp.id}`}
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
                  >
                    Moderator note (required for Changes Requested or Rejected)
                  </label>
                  <textarea
                    id={`exp-note-${exp.id}`}
                    rows={2}
                    maxLength={EXPERIENCE_REVIEW_NOTE_MAX_LENGTH}
                    value={noteValue}
                    disabled={isBusy}
                    onChange={(event) =>
                      setNotesById((prev) => ({
                        ...prev,
                        [exp.id]: event.target.value,
                      }))
                    }
                    placeholder="Optional constructive feedback on approval; required when requesting changes or rejecting..."
                    className="mt-1.5 w-full rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none transition-colors"
                  />
                </div>

                {errMsg && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[#B45309]">
                    {errMsg}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDecision(exp, 'approved')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Approve</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDecision(exp, 'changes_requested')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#E8EDF4] disabled:opacity-60 transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Request changes</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDecision(exp, 'rejected')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#B45309]/35 bg-white px-4 py-2 text-xs font-semibold text-[#B45309] hover:bg-[#FFFBEB] disabled:opacity-60 transition-colors"
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Reject</span>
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
