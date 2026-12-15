import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Compass,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { OpportunityCard } from '../components/opportunities/OpportunityCard';
import {
  FieldVisualBanner,
  HERO_COURTYARD_IMAGE,
} from '../components/shared/FieldVisualBanner';
import { FIELDS_NON_RESTRICTIVE_NOTE, STARTING_FIELDS } from '../config/fields';
import { ROUTES } from '../config/navigation';
import {
  fetchPublishedOpportunities,
  formatFirestoreQueryErrorMessage,
} from '../services/firebase/opportunities';
import { OpportunityRecord } from '../types/opportunity';

const PLATFORM_PILLARS = [
  {
    index: '01',
    title: 'Discovery without restriction',
    description:
      'Explore across technical, civic, research, creative, venture, and sporting paths. Starting categories orient curiosity without locking you into a single track.',
  },
  {
    index: '02',
    title: 'Real campus opportunities',
    description:
      'Live opportunity listings, official HTTPS registration links, and transparent publisher attribution separate from verification status—never fabricated events.',
  },
  {
    index: '03',
    title: 'Student control and privacy',
    description:
      'Profiles, saved items, and reflections remain under student control, with transparent local versus cloud AI boundaries enforced across discovery tools.',
  },
];

const AI_STARTER_PROMPTS = [
  'I enjoy both campus journalism and data projects — what fields connect them?',
  'Looking for hands-on hardware or robotics workshops on campus',
  'How can I explore civic policy or student advocacy without prior experience?',
];

export function HomePage() {
  const navigate = useNavigate();
  const [imageFailed, setImageFailed] = useState(false);
  const [aiQuery, setAiQuery] = useState('');

  const [opportunities, setOpportunities] = useState<OpportunityRecord[]>([]);
  const [isLoadingOpps, setIsLoadingOpps] = useState(true);
  const [oppsError, setOppsError] = useState<string | null>(null);

  const loadFeaturedOpportunities = useCallback(async () => {
    setIsLoadingOpps(true);
    setOppsError(null);
    try {
      const page = await fetchPublishedOpportunities({
        category: 'all',
        pageSize: 4,
      });
      setOpportunities(page.items);
    } catch (error) {
      setOppsError(
        formatFirestoreQueryErrorMessage(
          error,
          'Unable to load live opportunities right now.'
        )
      );
    } finally {
      setIsLoadingOpps(false);
    }
  }, []);

  useEffect(() => {
    void loadFeaturedOpportunities();
  }, [loadFeaturedOpportunities]);

  const handleLaunchAiPrompt = (promptText: string) => {
    navigate(ROUTES.DISCOVER, {
      state: { prefillPrompt: promptText },
    });
  };

  const handleAiFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    handleLaunchAiPrompt(aiQuery.trim());
  };

  const getBentoSpanClass = (index: number) => {
    if (index === 0) return 'sm:col-span-2 lg:col-span-3';
    if (index === 1 || index === 5 || index === 6) return 'lg:col-span-3';
    return 'lg:col-span-2';
  };

  return (
    <div>
      {/* Daylight Mist Broadsheet Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
              Obafemi Awolowo University · Student Discovery Platform
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.06]">
              Discover interests, explore fields, and build beyond coursework.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
              Fieldmark helps OAU students explore emerging fields, connect
              their curiosity to meaningful campus activities, and reflect
              privately on what they learn along the way.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={ROUTES.FIELDS}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1E40AF] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Explore Fields</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTES.OPPORTUNITIES}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-5 py-2.5 text-sm font-semibold text-[#111E33] shadow-2xs hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Opportunities Directory</span>
              </Link>
            </div>
          </div>

          <figure className="relative lg:col-span-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 -z-10 rounded-full bg-gradient-to-tr from-[#3B82F6]/15 via-transparent to-[#F59E0B]/15 blur-2xl"
            />
            <div className="rounded-3xl border border-[#D7DFEA] bg-white p-2.5 shadow-lg">
              <div className="aspect-video overflow-hidden rounded-2xl bg-[#E8EDF4]">
                {!imageFailed ? (
                  <img
                    src={HERO_COURTYARD_IMAGE}
                    alt="University students sitting on campus courtyard steps collaborating over notebooks and a laptop"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E8EDF4] via-[#F4F6F9] to-[#D7DFEA] p-6 text-center">
                    <BookOpen
                      className="h-8 w-8 text-[#1E3A8A]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 font-serif text-lg font-medium text-[#0F172A]">
                      Fieldmark
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                      Student collaboration and field discovery
                    </p>
                  </div>
                )}
              </div>
            </div>
            <figcaption className="mt-3 px-1 text-xs italic text-[#475569]">
              Representative campus scene depicting student study and peer
              discovery (not an archival photograph of a specific university
              building).
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Live Published Opportunities + Midnight Cobalt AI Companion Studio */}
      <section
        aria-labelledby="live-opportunities-heading"
        className="border-t border-[#D7DFEA] bg-white/75"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
                    Live Firestore Listings
                  </p>
                  <h2
                    id="live-opportunities-heading"
                    className="mt-1.5 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl"
                  >
                    Published opportunities
                  </h2>
                </div>
                <Link
                  to={ROUTES.OPPORTUNITIES}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>View all opportunities</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6">
                {isLoadingOpps ? (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {[0, 1].map((idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-[#D7DFEA] bg-white p-6 shadow-xs"
                      >
                        <div className="h-3.5 w-36 rounded-lg bg-[#E8EDF4]" />
                        <div className="mt-4 h-6 w-4/5 rounded-lg bg-[#E8EDF4]" />
                        <div className="mt-3 h-4 w-full rounded-lg bg-[#E8EDF4]" />
                        <div className="mt-2 h-4 w-2/3 rounded-lg bg-[#E8EDF4]" />
                      </div>
                    ))}
                  </div>
                ) : oppsError ? (
                  <div
                    role="alert"
                    className="rounded-2xl border border-[#B45309]/35 bg-[#FFFBEB] p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                        aria-hidden="true"
                      />
                      <p>{oppsError}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void loadFeaturedOpportunities()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] shrink-0 transition-colors"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  </div>
                ) : opportunities.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {opportunities.map((opportunity) => (
                      <OpportunityCard
                        key={opportunity.id}
                        opportunity={opportunity}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#D7DFEA] bg-[#F4F6F9] p-6 sm:p-8">
                    <div className="flex items-start gap-3">
                      <Compass
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A8A]"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                          No published opportunities are live yet
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                          Fieldmark only displays real listings published in
                          Cloud Firestore by approved organisers—never placeholder
                          events or invented organisations.
                        </p>
                        <Link
                          to={ROUTES.OPPORTUNITIES}
                          className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:text-[#B45309]"
                        >
                          <span>Open Opportunities Directory</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Midnight Cobalt AI Studio Deck */}
            <aside
              aria-labelledby="home-ai-card-heading"
              className="relative overflow-hidden lg:col-span-4 rounded-3xl bg-[#111E33] p-7 text-[#F4F6F9] shadow-lg"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#3B82F6]/20 blur-2xl"
              />

              <div className="relative flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-[#FDE68A]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="home-ai-card-heading"
                    className="font-serif text-xl font-semibold text-white"
                  >
                    Fieldmark AI
                  </h2>
                  <p className="text-xs text-white/75">
                    Personal discovery companion
                  </p>
                </div>
              </div>

              <p className="relative mt-4 text-sm leading-relaxed text-white/85">
                Organise curiosity across fields, reflect privately on experiences,
                or find grounded listings. Prefers on-device browser inference with
                explicit cloud consent safeguards.
              </p>

              <div className="relative mt-5 space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#FDE68A]">
                  Try a starting question
                </p>
                <div className="flex flex-col gap-2">
                  {AI_STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleLaunchAiPrompt(prompt)}
                      className="rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2.5 text-left text-xs leading-snug text-white/90 hover:bg-white/15 transition-colors duration-150"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAiFormSubmit} className="relative mt-5 flex gap-2">
                <label htmlFor="home-ai-quick-prompt" className="sr-only">
                  Ask Fieldmark AI what you want to explore
                </label>
                <input
                  id="home-ai-quick-prompt"
                  type="text"
                  value={aiQuery}
                  onChange={(event) => setAiQuery(event.target.value)}
                  placeholder="What are you curious about?"
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-white/55 focus:border-[#F59E0B]"
                />
                <button
                  type="submit"
                  aria-label="Open Fieldmark AI with question"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#F59E0B] px-3 text-[#0F172A] hover:bg-[#FDE68A] transition-colors duration-150 shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </aside>
          </div>
        </div>
      </section>

      {/* Seven Starting Categories with Orphan-Free Bento Grid */}
      <section
        aria-labelledby="starting-fields-heading"
        className="border-t border-[#D7DFEA]"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
                Starting Pathways
              </p>
              <h2
                id="starting-fields-heading"
                className="mt-1.5 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl"
              >
                Seven starting categories
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {FIELDS_NON_RESTRICTIVE_NOTE}
              </p>
            </div>
            <Link
              to={ROUTES.FIELDS}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span>Explore all fields</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {STARTING_FIELDS.map((field, index) => (
              <Link
                key={field.id}
                to={`${ROUTES.OPPORTUNITIES}?category=${field.id}`}
                className={`group overflow-hidden rounded-2xl border border-[#D7DFEA] bg-white shadow-xs transition-all duration-150 studio-ease hover:-translate-y-0.5 hover:border-[#1E3A8A]/40 hover:shadow-md flex flex-col ${getBentoSpanClass(
                  index
                )}`}
              >
                <FieldVisualBanner
                  category={field.id}
                  aspectClassName="aspect-[16/9]"
                />
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#475569]">
                      <span className="font-mono font-medium tabular-nums text-[#B45309]">
                        {field.indexLabel}
                      </span>
                      <span>{field.group}</span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                      {field.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {field.examples.join(' · ')}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Pillars & Roadmap CTA */}
      <section
        aria-labelledby="pillars-heading"
        className="border-t border-[#D7DFEA] bg-white/80"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <h2
              id="pillars-heading"
              className="font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl"
            >
              Built around student curiosity and trust
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              Public field discovery, student accounts, opportunity publishing,
              participation workspaces, hybrid AI discovery, notifications, and
              audited moderation work together across one cohesive platform.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {PLATFORM_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="border-t border-[#D7DFEA] pt-6"
              >
                <span className="font-mono text-xs font-medium tabular-nums text-[#B45309]">
                  {pillar.index}
                </span>
                <h3 className="mt-2 font-serif text-lg font-semibold text-[#0F172A]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-12 rounded-3xl border border-[#D7DFEA] bg-[#E8EDF4]/85 p-7 sm:p-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                Inspect the eight-milestone architecture roadmap
              </h3>
              <p className="mt-1 text-sm text-[#475569]">
                Review how Firebase, role workspaces, and hybrid AI fit into
                Technical Architecture Draft 1.1.
              </p>
            </div>
            <Link
              to={ROUTES.ROADMAP}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E3A8A] shadow-2xs hover:bg-[#F4F6F9] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span>Open Roadmap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
