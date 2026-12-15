import { useState } from 'react';
import { InferenceSource } from 'firebase/ai';
import {
  AlertCircle,
  ArrowRight,
  Cloud,
  Compass,
  Cpu,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getOpportunityDetailPath, ROUTES } from '../../config/navigation';
import { runGroundedDevelopmentSuggestions } from '../../services/ai/groundedDiscovery';
import { formatInferenceSourceLabel } from '../../services/ai/hybridAiClient';
import {
  AI_INPUT_MAX_LENGTH,
  AI_INPUT_MIN_LENGTH,
} from '../../services/ai/hybridAiValidation';
import {
  extractSafeHttpsDomain,
  getCategoryTitle,
  getEffectiveOpportunityStatus,
} from '../../services/firebase/opportunityValidation';
import {
  AiResponseEnvelope,
  DevelopmentSuggestionsResult,
} from '../../types/ai';
import {
  OpportunityStatusIndicator,
  OrganisationVerificationIndicator,
} from '../opportunities/OpportunityMeta';

interface DevelopmentSuggestionsPanelProps {
  isSignedIn: boolean;
  cloudAiConsent: boolean;
  selectedInterests: readonly string[];
}

export function DevelopmentSuggestionsPanel({
  isSignedIn,
  cloudAiConsent,
  selectedInterests,
}: DevelopmentSuggestionsPanelProps) {
  const [goalText, setGoalText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [emptyFirestoreNotice, setEmptyFirestoreNotice] = useState(false);
  const [envelope, setEnvelope] =
    useState<AiResponseEnvelope<DevelopmentSuggestionsResult> | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const clean = goalText.trim();
    if (clean.length < AI_INPUT_MIN_LENGTH) {
      setErrorMessage(
        `Describe what you want to explore next in at least ${AI_INPUT_MIN_LENGTH} characters.`
      );
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setEmptyFirestoreNotice(false);
    setEnvelope(null);

    try {
      const outcome = await runGroundedDevelopmentSuggestions({
        goalText: clean,
        selectedInterests,
        isSignedIn,
        cloudAiConsent,
      });

      if (!outcome.envelope || outcome.availablePublishedCount === 0) {
        setEmptyFirestoreNotice(true);
        return;
      }

      setEnvelope(outcome.envelope);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not load grounded development suggestions right now.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="development-suggestions-heading"
      className="rounded-3xl border border-[#D7DFEA] bg-white p-6 sm:p-7 shadow-xs"
    >
      <div className="flex items-start gap-3 border-b border-[#D7DFEA] pb-5">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8EDF4] text-[#1E3A8A]">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
            Assistant C · Grounded in Live Firestore Opportunities
          </p>
          <h2
            id="development-suggestions-heading"
            className="mt-1 font-serif text-2xl font-semibold text-[#0F172A]"
          >
            Development Suggestions
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
            Retrieves real published opportunities from Cloud Firestore and
            validates every suggested opportunity ID and official registration
            link against actual database records—never fabricated events.
          </p>
        </div>
      </div>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="mt-5 space-y-4"
      >
        <div>
          <label
            htmlFor="dev-suggestions-goal"
            className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
          >
            What kind of next step or skill are you exploring?
          </label>
          <textarea
            id="dev-suggestions-goal"
            rows={3}
            maxLength={AI_INPUT_MAX_LENGTH}
            value={goalText}
            onChange={(event) => setGoalText(event.target.value)}
            placeholder="e.g. Looking for hands-on workshops, research groups, or campus hackathons to build practical systems experience..."
            className="mt-2 w-full rounded-xl border border-[#D7DFEA] bg-[#F4F6F9] px-4 py-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:bg-white transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#1E40AF] disabled:opacity-60 transition-colors duration-150"
        >
          <Sparkles className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
          <span>
            {isLoading
              ? 'Checking published Firestore listings...'
              : 'Suggest grounded opportunities'}
          </span>
        </button>
      </form>

      {emptyFirestoreNotice && (
        <div className="mt-5 rounded-2xl border border-[#D7DFEA] bg-[#E8EDF4]/65 p-5 text-sm text-[#475569]">
          <p className="font-semibold text-[#0F172A]">
            No published opportunities are currently available in Firestore
          </p>
          <p className="mt-1.5 leading-relaxed">
            Fieldmark never fabricates placeholder listings, organisations,
            or registration links. Browse the{' '}
            <Link
              to={ROUTES.OPPORTUNITIES}
              className="font-semibold text-[#1E3A8A] underline"
            >
              Opportunities Directory
            </Link>{' '}
            or check back after approved organisers publish listings.
          </p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#B45309]/35 bg-[#FFFBEB] p-4 text-sm text-[#0F172A]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
            aria-hidden="true"
          />
          <p>{errorMessage}</p>
        </div>
      )}

      {envelope && (
        <div className="mt-6 space-y-5 border-t border-[#D7DFEA] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D7DFEA] bg-[#E8EDF4]/65 px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A]">
              {envelope.meta.inferenceSource === InferenceSource.ON_DEVICE ? (
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {formatInferenceSourceLabel(envelope.meta.inferenceSource)}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[#1E3A8A]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Firestore IDs verified</span>
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#0F172A]">
            {envelope.data.summary}
          </p>

          {envelope.data.recommendations.length > 0 ? (
            <div className="space-y-4">
              {envelope.data.recommendations.map((rec) => {
                const opp = rec.opportunity;
                const safeDomain = extractSafeHttpsDomain(opp.registrationUrl);
                const effectiveStatus = getEffectiveOpportunityStatus(
                  opp.status,
                  opp.deadline
                );

                return (
                  <article
                    key={opp.id}
                    className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-medium text-[#B45309]">
                        {getCategoryTitle(opp.category)} · {opp.type}
                      </span>
                      <OpportunityStatusIndicator status={effectiveStatus} />
                    </div>

                    <h3 className="mt-2 font-serif text-lg font-semibold text-[#0F172A]">
                      <Link
                        to={getOpportunityDetailPath(opp.id)}
                        className="hover:text-[#1E3A8A] transition-colors"
                      >
                        {opp.title}
                      </Link>
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#475569]">
                      <span>
                        Created by{' '}
                        <strong className="text-[#0F172A]">
                          {opp.organiserName}
                        </strong>
                      </span>
                      <OrganisationVerificationIndicator
                        verificationStatus={opp.verificationStatus}
                      />
                    </div>

                    <p className="mt-3 text-sm text-[#0F172A]">
                      <strong className="text-[#1E3A8A]">Why it fits:</strong>{' '}
                      {rec.reason}
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                      <strong className="text-[#0F172A]">
                        Suggested next step:
                      </strong>{' '}
                      {rec.suggestedAction}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#D7DFEA] pt-3.5">
                      <Link
                        to={getOpportunityDetailPath(opp.id)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors"
                      >
                        <span>View opportunity details</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {safeDomain && (
                        <a
                          href={opp.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D7DFEA] bg-white px-4 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors"
                        >
                          <span>Official link ({safeDomain})</span>
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9] p-4 text-sm text-[#475569]">
              No retrieved published opportunities passed exact Firestore ID
              grounding for that query. Browse the{' '}
              <Link
                to={ROUTES.OPPORTUNITIES}
                className="font-semibold text-[#1E3A8A] underline"
              >
                Opportunities Directory
              </Link>{' '}
              directly to explore all published listings.
            </div>
          )}

          {envelope.data.exploratory_prompts.length > 0 && (
            <div className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9] p-4 sm:p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                Exploratory Questions
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#475569]">
                {envelope.data.exploratory_prompts.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
