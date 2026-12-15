import { useMemo, useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FieldVisualBanner } from '../components/shared/FieldVisualBanner';
import {
  FIELD_GROUPS,
  FIELDS_NON_RESTRICTIVE_NOTE,
  STARTING_FIELDS,
} from '../config/fields';
import { ROUTES } from '../config/navigation';
import { FieldGroup } from '../types/navigation';

export function FieldsPage() {
  const [selectedGroup, setSelectedGroup] = useState<FieldGroup>('All');

  const visibleFields = useMemo(() => {
    if (selectedGroup === 'All') {
      return STARTING_FIELDS;
    }
    return STARTING_FIELDS.filter((field) => field.group === selectedGroup);
  }, [selectedGroup]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="border-b border-[#D7DFEA] pb-8">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
          Public Discovery · Non-Restrictive Starting Guide
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          Explore starting fields and interests
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569]">
          {FIELDS_NON_RESTRICTIVE_NOTE}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter fields by domain group"
          className="flex flex-wrap items-center gap-2"
        >
          {FIELD_GROUPS.map((group) => {
            const isActive = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                aria-pressed={isActive}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#1E3A8A] text-white shadow-xs'
                    : 'border border-[#D7DFEA] bg-white text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A]'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs tabular-nums text-[#475569]">
          Showing {visibleFields.length} of {STARTING_FIELDS.length} starting
          categories
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {visibleFields.map((field) => (
          <article
            key={field.id}
            className="studio-ease group flex flex-col overflow-hidden rounded-2xl border border-[#D7DFEA] bg-white shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1E3A8A]/45 hover:shadow-md"
          >
            <FieldVisualBanner
              category={field.id}
              aspectClassName="aspect-[16/9]"
              badgeText={`Category ${field.indexLabel}`}
            />

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="text-xs font-medium text-[#475569]">
                  {field.group}
                </p>
                <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#0F172A]">
                  {field.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {field.summary}
                </p>

                <div className="mt-5 border-t border-[#D7DFEA] pt-4 space-y-2 text-xs text-[#475569]">
                  <p>
                    <span className="font-semibold text-[#0F172A]">
                      Starting examples:{' '}
                    </span>
                    {field.examples.join(' · ')}
                  </p>
                  <p>
                    <span className="font-semibold text-[#0F172A]">
                      Typical formats:{' '}
                    </span>
                    {field.activityFormats.join(' · ')}
                  </p>
                  {field.id === 'sports-physical' && (
                    <p className="pt-1 text-[#475569]">
                      Scope note: Supports sports discovery and participation
                      interest only (excludes team management, fixtures, or
                      league tables).
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 border-t border-[#D7DFEA] pt-4">
                <Link
                  to={`${ROUTES.OPPORTUNITIES}?category=${field.id}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Open in Opportunities Directory</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <aside className="mt-10 rounded-3xl border border-[#D7DFEA] bg-[#E8EDF4]/80 p-6 sm:p-7">
        <div className="flex items-start gap-3">
          <Compass
            className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A8A]"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#0F172A]">
              Still figuring out where to begin?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              Use Fieldmark AI to organise curiosity across multiple fields
              with hybrid on-device and cloud inference—without narrowing future
              choices.
            </p>
            <Link
              to={ROUTES.DISCOVER}
              className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors duration-150"
            >
              <span>Open Fieldmark AI Discovery</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
