import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Heart,
  Lock,
  Sparkles,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useFirebase } from '../../app/FirebaseProvider';
import { ROUTES } from '../../config/navigation';
import { formatFirestoreQueryErrorMessage } from '../../services/firebase/opportunities';
import {
  createParticipationRecord,
  fetchOpportunityEngagementForStudent,
  markOpportunityInterested,
  saveOpportunity,
  unmarkOpportunityInterested,
  unsaveOpportunity,
} from '../../services/firebase/participation';
import {
  PARTICIPATION_NOTES_MAX_LENGTH,
  validateParticipationInput,
} from '../../services/firebase/participationValidation';
import { OpportunityRecord } from '../../types/opportunity';

interface OpportunityEngagementActionsProps {
  opportunity: OpportunityRecord;
}

export function OpportunityEngagementActions({
  opportunity,
}: OpportunityEngagementActionsProps) {
  const { isAuthReady, currentUser } = useFirebase();
  const location = useLocation();

  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isInterested, setIsInterested] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  const [isSavingBookmark, setIsSavingBookmark] = useState(false);
  const [isTogglingInterest, setIsTogglingInterest] = useState(false);

  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');
  const [isSubmittingCompletion, setIsSubmittingCompletion] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const loadEngagement = useCallback(async () => {
    if (!currentUser) {
      setIsSaved(false);
      setIsInterested(false);
      setCompletedCount(0);
      return;
    }

    setIsLoading(true);
    setActionError(null);
    try {
      const state = await fetchOpportunityEngagementForStudent(
        currentUser.uid,
        opportunity.id
      );
      setIsSaved(state.isSaved);
      setIsInterested(state.isInterested);
      setCompletedCount(state.completedCount);
    } catch (error) {
      setActionError(
        formatFirestoreQueryErrorMessage(
          error,
          'Could not load your saved or participation status right now.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, opportunity.id]);

  useEffect(() => {
    if (isAuthReady) {
      void loadEngagement();
    }
  }, [isAuthReady, loadEngagement]);

  if (opportunity.publicationStatus !== 'published') {
    return null;
  }

  if (isAuthReady && !currentUser) {
    return (
      <section
        aria-label="Student participation actions"
        className="mt-6 rounded-3xl border border-[#D7DFEA] bg-[#E8EDF4]/75 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-[#475569]">
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A8A]"
              aria-hidden="true"
            />
            <p>
              <strong className="text-[#0F172A]">
                Private student actions:
              </strong>{' '}
              sign in to bookmark this opportunity, mark interest, or log
              self-reported completion in your private workspace.
            </p>
          </div>
          <Link
            to={ROUTES.AUTH}
            state={{ from: `${location.pathname}${location.search}` }}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors duration-150 whitespace-nowrap"
          >
            Sign in to track
          </Link>
        </div>
      </section>
    );
  }

  const handleToggleSave = async () => {
    if (!currentUser || isSavingBookmark) return;
    setIsSavingBookmark(true);
    setActionError(null);
    setActionNotice(null);
    try {
      if (isSaved) {
        await unsaveOpportunity(currentUser.uid, opportunity.id);
        setIsSaved(false);
        setActionNotice('Removed from your saved opportunities.');
      } else {
        await saveOpportunity(currentUser.uid, opportunity.id);
        setIsSaved(true);
        setActionNotice('Saved to your private Student Workspace.');
      }
    } catch (error) {
      setActionError(
        formatFirestoreQueryErrorMessage(
          error,
          'Could not update saved opportunity status.'
        )
      );
    } finally {
      setIsSavingBookmark(false);
    }
  };

  const handleToggleInterested = async () => {
    if (!currentUser || isTogglingInterest) return;
    setIsTogglingInterest(true);
    setActionError(null);
    setActionNotice(null);
    try {
      if (isInterested) {
        await unmarkOpportunityInterested(currentUser.uid, opportunity.id);
        setIsInterested(false);
        setActionNotice('Removed your private interested marker.');
      } else {
        await markOpportunityInterested(currentUser.uid, opportunity.id);
        setIsInterested(true);
        setActionNotice('Marked as interested in your private Student Workspace.');
      }
    } catch (error) {
      setActionError(
        formatFirestoreQueryErrorMessage(
          error,
          'Could not update interested status.'
        )
      );
    } finally {
      setIsTogglingInterest(false);
    }
  };

  const handleRecordCompletion = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentUser || isSubmittingCompletion) return;

    const errors = validateParticipationInput({
      targetType: 'opportunity',
      targetId: opportunity.id,
      targetTitle: opportunity.title,
      notes: completionNotes,
    });
    const firstError = Object.values(errors)[0];
    if (firstError) {
      setActionError(firstError);
      return;
    }

    setIsSubmittingCompletion(true);
    setActionError(null);
    setActionNotice(null);
    try {
      await createParticipationRecord(currentUser.uid, {
        targetType: 'opportunity',
        targetId: opportunity.id,
        targetTitle: opportunity.title,
        notes: completionNotes,
      });
      setCompletedCount((prev) => prev + 1);
      setCompletionNotes('');
      setShowCompleteForm(false);
      setActionNotice(
        'Self-reported completion saved privately in your Student Workspace.'
      );
    } catch (error) {
      setActionError(
        formatFirestoreQueryErrorMessage(
          error,
          'Could not record self-reported completion.'
        )
      );
    } finally {
      setIsSubmittingCompletion(false);
    }
  };

  return (
    <section
      aria-label="Private student tracking actions"
      className="mt-6 rounded-3xl border border-[#D7DFEA] bg-white p-5 sm:p-6 shadow-xs"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
            Private Student Tracking
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Saved items, interest markers, and completions stay private to your
            account—organisers and other students cannot view them.
          </p>
        </div>

        <Link
          to={ROUTES.WORKSPACE}
          className="text-xs font-semibold text-[#1E3A8A] hover:text-[#B45309] whitespace-nowrap shrink-0 transition-colors"
        >
          Open Student Workspace
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={isLoading || isSavingBookmark}
          aria-pressed={isSaved}
          onClick={() => void handleToggleSave()}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-150 disabled:opacity-60 ${
            isSaved
              ? 'border border-[#1E3A8A] bg-[#1E3A8A] text-white hover:bg-[#1E40AF]'
              : 'border border-[#D7DFEA] bg-[#F4F6F9] text-[#0F172A] hover:bg-[#E8EDF4]'
          }`}
        >
          <Bookmark className="h-4 w-4" aria-hidden="true" />
          <span>{isSaved ? 'Saved' : 'Save opportunity'}</span>
        </button>

        <button
          type="button"
          disabled={isLoading || isTogglingInterest}
          aria-pressed={isInterested}
          onClick={() => void handleToggleInterested()}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-150 disabled:opacity-60 ${
            isInterested
              ? 'border border-[#B45309] bg-[#B45309] text-white hover:bg-[#92400E]'
              : 'border border-[#D7DFEA] bg-[#F4F6F9] text-[#0F172A] hover:bg-[#E8EDF4]'
          }`}
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
          <span>{isInterested ? 'Interested' : 'Mark interested'}</span>
        </button>

        <button
          type="button"
          disabled={isLoading}
          aria-expanded={showCompleteForm}
          onClick={() => {
            setShowCompleteForm((prev) => !prev);
            setActionError(null);
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-sm font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors duration-150"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>
            {completedCount > 0
              ? `Log completion again (${completedCount} logged)`
              : 'Mark completed (self-reported)'}
          </span>
        </button>
      </div>

      {showCompleteForm && (
        <form
          onSubmit={(event) => void handleRecordCompletion(event)}
          className="mt-5 rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9] p-5"
        >
          <p className="text-xs font-semibold text-[#0F172A]">
            Record self-reported completion
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            This entry is recorded strictly as <strong>self-reported</strong>{' '}
            for your personal history and is not independently verified by
            Fieldmark or the organiser.
          </p>

          <label
            htmlFor="opp-completion-notes"
            className="mt-3 block text-xs font-semibold uppercase tracking-wider text-[#475569]"
          >
            Optional completion notes (max {PARTICIPATION_NOTES_MAX_LENGTH}{' '}
            characters)
          </label>
          <textarea
            id="opp-completion-notes"
            rows={3}
            maxLength={PARTICIPATION_NOTES_MAX_LENGTH}
            value={completionNotes}
            onChange={(event) => setCompletionNotes(event.target.value)}
            placeholder="What did you participate in or practise?"
            className="mt-1.5 w-full rounded-xl border border-[#D7DFEA] bg-white px-4 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] transition-colors"
          />

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSubmittingCompletion}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors duration-150"
            >
              <Sparkles className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              <span>
                {isSubmittingCompletion
                  ? 'Saving completion...'
                  : 'Save self-reported completion'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowCompleteForm(false)}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#E8EDF4] transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {actionError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-2xl border border-[#B45309]/35 bg-[#FFFBEB] p-3.5 text-xs text-[#0F172A]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
            aria-hidden="true"
          />
          <p>{actionError}</p>
        </div>
      )}

      {actionNotice && (
        <p role="status" className="mt-3 text-xs font-medium text-[#1E3A8A]">
          {actionNotice}
        </p>
      )}
    </section>
  );
}
