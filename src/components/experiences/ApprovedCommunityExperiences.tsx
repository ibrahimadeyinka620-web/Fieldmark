import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, RefreshCw } from 'lucide-react';
import { useFirebase } from '../../app/FirebaseProvider';
import { ReportContentDialog } from '../moderation/ReportContentDialog';
import { formatFirestoreQueryErrorMessage } from '../../services/firebase/opportunities';
import {
  formatWatDateOnly,
  getCategoryTitle,
} from '../../services/firebase/opportunityValidation';
import {
  createParticipationRecord,
  fetchApprovedExperiences,
} from '../../services/firebase/participation';
import { FieldCategoryId } from '../../types/navigation';
import { ExperienceSubmissionRecord } from '../../types/participation';

interface ApprovedCommunityExperiencesProps {
  category?: FieldCategoryId;
}

export function ApprovedCommunityExperiences({
  category = 'all',
}: ApprovedCommunityExperiencesProps) {
  const { currentUser } = useFirebase();

  const [experiences, setExperiences] = useState<ExperienceSubmissionRecord[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const loadApproved = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const items = await fetchApprovedExperiences(category);
      setExperiences(items);
    } catch (error) {
      setErrorMessage(
        formatFirestoreQueryErrorMessage(
          error,
          'Unable to load approved community experiences right now.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [category]);

  useEffect(() => {
    void loadApproved();
  }, [loadApproved]);

  const handleMarkCompleted = async (exp: ExperienceSubmissionRecord) => {
    if (!currentUser || markingId) return;
    setMarkingId(exp.id);
    setFeedbackNotice(null);
    setErrorMessage(null);
    try {
      await createParticipationRecord(currentUser.uid, {
        targetType: 'experience',
        targetId: exp.id,
        targetTitle: exp.title,
        notes: '',
      });
      setFeedbackNotice(
        `Logged self-reported completion for "${exp.title}" in your Student Workspace.`
      );
    } catch (error) {
      setErrorMessage(
        formatFirestoreQueryErrorMessage(
          error,
          'Could not record completion for this experience.'
        )
      );
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <section
      aria-labelledby="approved-community-experiences-heading"
      className="mt-14 border-t border-[#D7DFEA] pt-12"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
            Community Discovery · Admin-Approved Experiences
          </p>
          <h2
            id="approved-community-experiences-heading"
            className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl"
          >
            Approved Community Experiences
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Read-only peer learning experiences reviewed and approved by Campus
            Signal administrators. Pending, rejected, or changes-requested
            submissions never appear here.
          </p>
        </div>
      </div>

      {feedbackNotice && (
        <div
          role="status"
          className="mt-5 rounded-2xl border border-[#1E3A8A]/30 bg-[#E8EDF4] p-4 text-xs font-medium text-[#0F172A]"
        >
          {feedbackNotice}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#B45309]/35 bg-[#FFFBEB]/85 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-sm text-[#0F172A]">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <p>{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadApproved()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="mt-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#D7DFEA] bg-white p-6"
              >
                <div className="h-4 w-40 rounded-lg bg-[#E8EDF4]" />
                <div className="mt-3 h-6 w-2/3 rounded-lg bg-[#E8EDF4]" />
                <div className="mt-3 h-4 w-full rounded-lg bg-[#E8EDF4]" />
              </div>
            ))}
          </div>
        ) : experiences.length === 0 ? (
          <div className="rounded-3xl border border-[#D7DFEA] bg-[#E8EDF4]/65 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <BookOpen
                className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A8A]"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                  No approved community experiences yet
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#475569]">
                  Student-submitted experiences become public only after
                  administrator approval. Signed-in students can submit an
                  experience from their Student Workspace.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {experiences.map((exp) => (
              <article
                key={exp.id}
                className="studio-ease flex flex-col justify-between rounded-2xl border border-[#D7DFEA] bg-white p-6 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1E3A8A]/45 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7DFEA] pb-3.5 text-xs">
                    <span className="font-mono font-medium text-[#B45309]">
                      {getCategoryTitle(exp.category)}
                    </span>
                    <span className="font-mono tabular-nums text-[#1E3A8A]">
                      Approved · {formatWatDateOnly(exp.reviewedAt ?? exp.updatedAt)}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-[#0F172A]">
                    {exp.title}
                  </h3>
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
                    {exp.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D7DFEA] pt-4">
                  {currentUser && (
                    <button
                      type="button"
                      disabled={markingId === exp.id}
                      onClick={() => void handleMarkCompleted(exp)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D7DFEA] bg-[#F4F6F9] px-3.5 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] disabled:opacity-60 transition-colors"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {markingId === exp.id
                          ? 'Recording...'
                          : 'Mark completed (self-reported)'}
                      </span>
                    </button>
                  )}

                  <ReportContentDialog
                    targetType="experience"
                    targetId={exp.id}
                    targetTitle={exp.title}
                    buttonLabel="Report experience"
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
