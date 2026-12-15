import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getOpportunityDetailPath } from '../../config/navigation';
import {
  formatFormatLabel,
  formatWatDateOnly,
  getCategoryTitle,
  getEffectiveOpportunityStatus,
} from '../../services/firebase/opportunityValidation';
import { OpportunityRecord } from '../../types/opportunity';
import { FieldVisualBanner } from '../shared/FieldVisualBanner';
import {
  OpportunityStatusIndicator,
  OrganisationVerificationIndicator,
} from './OpportunityMeta';

interface OpportunityCardProps {
  opportunity: OpportunityRecord;
  directorySearch?: string;
  showCategoryBanner?: boolean;
}

export function OpportunityCard({
  opportunity,
  directorySearch,
  showCategoryBanner = false,
}: OpportunityCardProps) {
  const effectiveStatus = getEffectiveOpportunityStatus(
    opportunity.status,
    opportunity.deadline
  );
  const detailPath = getOpportunityDetailPath(opportunity.id);
  const linkState = directorySearch ? { directorySearch } : undefined;

  const scheduleLabel = opportunity.deadline
    ? `Deadline: ${formatWatDateOnly(opportunity.deadline)}`
    : opportunity.eventDate
      ? `Event: ${formatWatDateOnly(opportunity.eventDate)}`
      : 'No fixed deadline';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#D7DFEA] bg-white shadow-xs transition-all duration-150 studio-ease hover:-translate-y-0.5 hover:border-[#1E3A8A]/40 hover:shadow-md">
      {showCategoryBanner && (
        <FieldVisualBanner
          category={opportunity.category}
          aspectClassName="aspect-[21/9]"
        />
      )}

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7DFEA] pb-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[#475569]">
              <span className="font-mono font-medium text-[#B45309]">
                {getCategoryTitle(opportunity.category)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{opportunity.type}</span>
              <span aria-hidden="true">·</span>
              <span>{formatFormatLabel(opportunity.format)}</span>
            </div>
            <OpportunityStatusIndicator status={effectiveStatus} />
          </div>

          <h2 className="mt-4 font-serif text-xl font-semibold tracking-tight text-[#0F172A]">
            <Link
              to={detailPath}
              state={linkState}
              className="hover:text-[#1E3A8A] transition-colors duration-150"
            >
              {opportunity.title}
            </Link>
          </h2>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#475569]">
            {opportunity.description}
          </p>

          <div className="mt-4 space-y-1.5 border-t border-[#D7DFEA] pt-4 text-xs">
            <p className="text-[#0F172A]">
              <span className="text-[#475569]">Created by </span>
              <span className="font-semibold">{opportunity.organiserName}</span>
            </p>
            <div>
              <OrganisationVerificationIndicator
                verificationStatus={opportunity.verificationStatus}
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D7DFEA] pt-4 text-xs text-[#475569]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{opportunity.location}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{scheduleLabel}</span>
            </span>
          </div>

          <Link
            to={detailPath}
            state={linkState}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>View details</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
