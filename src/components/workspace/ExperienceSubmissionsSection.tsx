import { useState } from 'react';
import {
  AlertCircle,
  Edit3,
  FilePlus2,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { STARTING_FIELDS } from '../../config/fields';
import { formatFirestoreQueryErrorMessage } from '../../services/firebase/opportunities';
import {
  formatWatDateTime,
  getCategoryTitle,
} from '../../services/firebase/opportunityValidation';
import {
  canAuthorEditExperience,
  canAuthorResubmitExperience,
  canAuthorWithdrawExperience,
  EXPERIENCE_DESCRIPTION_MAX_LENGTH,
  EXPERIENCE_TITLE_MAX_LENGTH,
  formatExperienceReviewStatusLabel,
  validateExperienceSubmissionInput,
} from '../../services/firebase/participationValidation';
import { OpportunityCategoryValue } from '../../types/opportunity';
import {
  ExperienceSubmissionInput,
  ExperienceSubmissionRecord,
} from '../../types/participation';

interface ExperienceSubmissionsSectionProps {
  submissions: ExperienceSubmissionRecord[];
  onCreateSubmission: (input: ExperienceSubmissionInput) => Promise<void>;
  onUpdateSubmission: (
    experienceId: string,
    input: ExperienceSubmissionInput,
    options?: { resubmitForReview?: boolean }
  ) => Promise<void>;
  onDeleteSubmission: (experienceId: string) => Promise<void>;
}

const CATEGORY_OPTIONS: { value: OpportunityCategoryValue; label: string }[] = [
  ...STARTING_FIELDS.map((field) => ({ value: field.id, label: field.title })),
  { value: 'other', label: 'Other' },
];

export function ExperienceSubmissionsSection({
  submissions,
  onCreateSubmission,
  onUpdateSubmission,
  onDeleteSubmission,
}: ExperienceSubmissionsSectionProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] =
    useState<OpportunityCategoryValue>('software-digital');
  const [formError, setFormError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] =
    useState<OpportunityCategoryValue>('software-digital');
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: ExperienceSubmissionInput = { title, description, category };
    const errors = validateExperienceSubmissionInput(payload);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      setFormError(firstError);
      return;
    }

    setIsCreating(true);
    setFormError(null);
    try {
      await onCreateSubmission(payload);
      setTitle('');
      setDescription('');
      setCategory('software-digital');
      setShowCreateForm(false);
    } catch (error) {
      setFormError(
        formatFirestoreQueryErrorMessage(
          error,
          'Could not submit your experience right now.'
        )
      );
    } finally {
      setIsCreating(false);
    }
  };

  const startEdit = (item: ExperienceSubmissionRecord) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDescription(item.description);
    setEditCategory(item.category);
    setEditError(null);
  };

  const handleSaveEdit = async (
    item: ExperienceSubmissionRecord,
    resubmitForReview: boolean
  ) => {
    const payload: ExperienceSubmissionInput = {
      title: editTitle,
      description: editDescription,
      category: editCategory,
    };
    const errors = validateExperienceSubmissionInput(payload);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      setEditError(firstError);
      return;
    }

    setIsSavingEdit(true);
    setEditError(null);
    try {
      await onUpdateSubmission(item.id, payload, { resubmitForReview });
      setEditingId(null);
    } catch (error) {
      setEditError(
        formatFirestoreQueryErrorMessage(
          error,
          'Could not update experience submission.'
        )
      );
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (experienceId: string) => {
    setDeletingId(experienceId);
    setActionError(null);
    try {
      await onDeleteSubmission(experienceId);
    } catch (error) {
      setActionError(
        formatFirestoreQueryErrorMessage(
          error,
          'Could not withdraw experience submission.'
        )
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-labelledby="experience-submissions-heading"
      className="rounded-3xl border border-[#D7DFEA] bg-white p-6 sm:p-8 shadow-sm shadow-[#1E3A8A]/[0.03]"
    >
      <div className="flex flex-col gap-3 border-b border-[#D7DFEA] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FilePlus2
              className="h-4 w-4 text-[#1E3A8A]"
              aria-hidden="true"
            />
            <h2
              id="experience-submissions-heading"
              className="font-serif text-xl font-semibold tabular-nums text-[#0F172A]"
            >
              Student Experience Submissions ({submissions.length})
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Submitted experiences remain private to you and administrators until
            approved by an admin. Approved entries appear in the public
            community experiences section.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowCreateForm((prev) => !prev);
            setFormError(null);
          }}
          className="inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl border border-[#D7DFEA] bg-[#F4F6F9] px-4 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors duration-150"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>
            {showCreateForm ? 'Close form' : 'Submit campus experience'}
          </span>
        </button>
      </div>

      {showCreateForm && (
        <form
          onSubmit={(event) => void handleCreate(event)}
          className="mt-5 rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9] p-5 space-y-4"
        >
          <div className="flex items-start gap-2.5 rounded-xl border border-[#D7DFEA] bg-white p-3.5 text-xs text-[#475569]">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A8A]"
              aria-hidden="true"
            />
            <p>
              New submissions enter as <strong className="text-[#0F172A]">pending</strong>{' '}
              and are hidden from public view until an administrator reviews and
              approves them.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="exp-title"
                className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
              >
                Experience title *
              </label>
              <input
                id="exp-title"
                type="text"
                required
                maxLength={EXPERIENCE_TITLE_MAX_LENGTH}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Peer Embedded Systems Study Group"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="exp-category"
                className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
              >
                Category *
              </label>
              <select
                id="exp-category"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as OpportunityCategoryValue)
                }
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none transition-colors"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="exp-description"
              className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
            >
              Description * (10–{EXPERIENCE_DESCRIPTION_MAX_LENGTH} characters)
            </label>
            <textarea
              id="exp-description"
              rows={4}
              required
              maxLength={EXPERIENCE_DESCRIPTION_MAX_LENGTH}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the campus experience, what students did, and why others might explore something similar..."
              className="mt-1.5 w-full rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none transition-colors"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-[#B45309]">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {isCreating ? 'Submitting for review...' : 'Submit for review'}
            </span>
          </button>
        </form>
      )}

      {actionError && (
        <p role="alert" className="mt-4 text-xs font-medium text-[#B45309]">
          {actionError}
        </p>
      )}

      {submissions.length === 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-[#475569]">
          You have not submitted any community experiences yet. Share a student
          learning experience above to submit it for administrator review.
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {submissions.map((item) => {
            const isEditing = editingId === item.id;
            const isDeleting = deletingId === item.id;
            const canEdit = canAuthorEditExperience(item.reviewStatus);
            const canResubmit = canAuthorResubmitExperience(item.reviewStatus);
            const canWithdraw = canAuthorWithdrawExperience(item.reviewStatus);

            return (
              <li
                key={item.id}
                className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9]/85 p-4 sm:p-5"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                          Title
                        </label>
                        <input
                          type="text"
                          maxLength={EXPERIENCE_TITLE_MAX_LENGTH}
                          value={editTitle}
                          onChange={(event) => setEditTitle(event.target.value)}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                          Category
                        </label>
                        <select
                          value={editCategory}
                          onChange={(event) =>
                            setEditCategory(
                              event.target.value as OpportunityCategoryValue
                            )
                          }
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none transition-colors"
                        >
                          {CATEGORY_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        Description
                      </label>
                      <textarea
                        rows={4}
                        maxLength={EXPERIENCE_DESCRIPTION_MAX_LENGTH}
                        value={editDescription}
                        onChange={(event) =>
                          setEditDescription(event.target.value)
                        }
                        className="mt-1 w-full rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none transition-colors"
                      />
                    </div>

                    {editError && (
                      <p role="alert" className="text-xs font-medium text-[#B45309]">
                        {editError}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {canResubmit ? (
                        <>
                          <button
                            type="button"
                            disabled={isSavingEdit}
                            onClick={() => void handleSaveEdit(item, true)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
                          >
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {isSavingEdit
                                ? 'Resubmitting...'
                                : 'Save & resubmit for review'}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={isSavingEdit}
                            onClick={() => void handleSaveEdit(item, false)}
                            className="inline-flex min-h-[40px] items-center rounded-xl border border-[#D7DFEA] bg-white px-4 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#E8EDF4] disabled:opacity-60 transition-colors"
                          >
                            Save draft edits
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isSavingEdit}
                          onClick={() => void handleSaveEdit(item, false)}
                          className="inline-flex min-h-[40px] items-center rounded-xl bg-[#1E3A8A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
                        >
                          {isSavingEdit ? 'Saving...' : 'Save changes'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex min-h-[40px] items-center rounded-xl border border-[#D7DFEA] bg-white px-4 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#E8EDF4] transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono text-[#B45309]">
                            {getCategoryTitle(item.category)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              item.reviewStatus === 'approved'
                                ? 'text-[#1E3A8A]'
                                : item.reviewStatus === 'changes_requested' ||
                                    item.reviewStatus === 'rejected'
                                  ? 'text-[#B45309]'
                                  : 'text-[#475569]'
                            }`}
                          >
                            {formatExperienceReviewStatusLabel(
                              item.reviewStatus
                            )}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#475569]">
                            Updated {formatWatDateTime(item.updatedAt, 'just now')}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-serif text-base font-semibold text-[#0F172A]">
                          {item.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {canResubmit ? 'Edit & resubmit' : 'Edit'}
                            </span>
                          </button>
                        )}
                        {canWithdraw && (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => void handleDelete(item.id)}
                            className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A] disabled:opacity-60 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {isDeleting ? 'Deleting...' : 'Withdraw'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
                      {item.description}
                    </p>

                    {item.reviewNote && (
                      <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#B45309]/30 bg-[#FFFBEB] p-3.5 text-xs text-[#0F172A]">
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                          aria-hidden="true"
                        />
                        <div>
                          <span className="font-semibold">
                            Administrator review note:
                          </span>{' '}
                          {item.reviewNote}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
