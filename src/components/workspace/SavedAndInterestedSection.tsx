import { ArrowRight, Bookmark, CheckCircle2, Heart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getOpportunityDetailPath, ROUTES } from '../../config/navigation';
import {
  formatWatDateOnly,
  getCategoryTitle,
  getEffectiveOpportunityStatus,
} from '../../services/firebase/opportunityValidation';
import { OpportunityRecord } from '../../types/opportunity';
import {
  InterestedOpportunityRecord,
  SavedOpportunityRecord,
} from '../../types/participation';
import { OpportunityStatusIndicator } from '../opportunities/OpportunityMeta';

interface SavedAndInterestedSectionProps {
  savedItems: SavedOpportunityRecord[];
  interestedItems: InterestedOpportunityRecord[];
  opportunityMap: Record<string, OpportunityRecord | null>;
  busyKey: string | null;
  onRemoveSaved: (opportunityId: string) => Promise<void>;
  onRemoveInterested: (opportunityId: string) => Promise<void>;
  onLogCompleted: (opportunity: OpportunityRecord) => Promise<void>;
}

export function SavedAndInterestedSection({
  savedItems,
  interestedItems,
  opportunityMap,
  busyKey,
  onRemoveSaved,
  onRemoveInterested,
  onLogCompleted,
}: SavedAndInterestedSectionProps) {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <section
        aria-labelledby="saved-opportunities-heading"
        className="rounded-3xl border border-[#D7DFEA] bg-white p-6 sm:p-7 shadow-sm shadow-[#1E3A8A]/[0.03]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#D7DFEA] pb-4">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
            <h2
              id="saved-opportunities-heading"
              className="font-serif text-xl font-semibold tabular-nums text-[#0F172A]"
            >
              Saved Opportunities ({savedItems.length})
            </h2>
          </div>
          <Link
            to={ROUTES.OPPORTUNITIES}
            className="whitespace-nowrap shrink-0 text-xs font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors"
          >
            Browse directory
          </Link>
        </div>

        {savedItems.length === 0 ? (
          <p className="mt-4 text-sm leading-relaxed text-[#475569]">
            You have not bookmarked any opportunities yet. Use{' '}
            <strong className="text-[#0F172A]">Save opportunity</strong> on any
            published listing to keep it here privately.
          </p>
        ) : (
          <ul className="mt-5 space-y-4">
            {savedItems.map((saved) => {
              const opp = opportunityMap[saved.opportunityId] ?? null;
              const isRemoving = busyKey === `unsave:${saved.opportunityId}`;
              const isCompleting = busyKey === `complete:${saved.opportunityId}`;

              return (
                <li
                  key={saved.id}
                  className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9]/85 p-4"
                >
                  {opp ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[#B45309]">
                          {getCategoryTitle(opp.category)}
                        </span>
                        <OpportunityStatusIndicator
                          status={getEffectiveOpportunityStatus(
                            opp.status,
                            opp.deadline
                          )}
                        />
                      </div>
                      <h3 className="mt-2 font-serif text-base font-semibold text-[#0F172A]">
                        <Link
                          to={getOpportunityDetailPath(opp.id)}
                          className="hover:text-[#1E3A8A] transition-colors"
                        >
                          {opp.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-[#475569]">
                        Created by {opp.organiserName} · Saved{' '}
                        {formatWatDateOnly(saved.savedAt, 'recently')}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Link
                          to={getOpportunityDetailPath(opp.id)}
                          className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors"
                        >
                          <span>Open listing</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          disabled={isCompleting}
                          onClick={() => void onLogCompleted(opp)}
                          className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#E8EDF4] disabled:opacity-60 transition-colors"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isCompleting ? 'Logging...' : 'Mark completed'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={isRemoving}
                          onClick={() => void onRemoveSaved(saved.opportunityId)}
                          className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A] disabled:opacity-60 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isRemoving ? 'Removing...' : 'Remove'}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">
                          Listing unavailable ({saved.opportunityId})
                        </p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          This opportunity may have been unpublished or removed by
                          its organiser.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isRemoving}
                        onClick={() => void onRemoveSaved(saved.opportunityId)}
                        className="inline-flex min-h-[38px] whitespace-nowrap shrink-0 items-center gap-1 rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#E8EDF4] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section
        aria-labelledby="interested-opportunities-heading"
        className="rounded-3xl border border-[#D7DFEA] bg-white p-6 sm:p-7 shadow-sm shadow-[#1E3A8A]/[0.03]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#D7DFEA] pb-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <h2
              id="interested-opportunities-heading"
              className="font-serif text-xl font-semibold tabular-nums text-[#0F172A]"
            >
              Interested Opportunities ({interestedItems.length})
            </h2>
          </div>
          <span className="font-mono text-xs text-[#475569]">
            Private to you
          </span>
        </div>

        {interestedItems.length === 0 ? (
          <p className="mt-4 text-sm leading-relaxed text-[#475569]">
            No opportunities marked as interested yet. Marking interest is
            separate from bookmarking and remains completely private to your
            account.
          </p>
        ) : (
          <ul className="mt-5 space-y-4">
            {interestedItems.map((item) => {
              const opp = opportunityMap[item.opportunityId] ?? null;
              const isRemoving = busyKey === `uninterest:${item.opportunityId}`;
              const isCompleting = busyKey === `complete:${item.opportunityId}`;

              return (
                <li
                  key={item.id}
                  className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9]/85 p-4"
                >
                  {opp ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[#B45309]">
                          {getCategoryTitle(opp.category)}
                        </span>
                        <OpportunityStatusIndicator
                          status={getEffectiveOpportunityStatus(
                            opp.status,
                            opp.deadline
                          )}
                        />
                      </div>
                      <h3 className="mt-2 font-serif text-base font-semibold text-[#0F172A]">
                        <Link
                          to={getOpportunityDetailPath(opp.id)}
                          className="hover:text-[#1E3A8A] transition-colors"
                        >
                          {opp.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-[#475569]">
                        Created by {opp.organiserName} · Marked interested{' '}
                        {formatWatDateOnly(item.markedAt, 'recently')}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Link
                          to={getOpportunityDetailPath(opp.id)}
                          className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors"
                        >
                          <span>Open listing</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          disabled={isCompleting}
                          onClick={() => void onLogCompleted(opp)}
                          className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#E8EDF4] disabled:opacity-60 transition-colors"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isCompleting ? 'Logging...' : 'Mark completed'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={isRemoving}
                          onClick={() =>
                            void onRemoveInterested(item.opportunityId)
                          }
                          className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A] disabled:opacity-60 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isRemoving ? 'Removing...' : 'Remove'}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">
                          Listing unavailable ({item.opportunityId})
                        </p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          This opportunity may have been unpublished or removed by
                          its organiser.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isRemoving}
                        onClick={() => void onRemoveInterested(item.opportunityId)}
                        className="inline-flex min-h-[38px] whitespace-nowrap shrink-0 items-center gap-1 rounded-xl border border-[#D7DFEA] bg-white px-3.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#E8EDF4] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
