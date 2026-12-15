import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DRAFT_MILESTONES } from '../config/milestones';

export function RoadmapPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#D7DFEA] pb-8">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
          Technical Architecture Draft 1.1 · Incremental Delivery
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          Implementation Roadmap
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569]">
          Fieldmark is built one milestone at a time. Each milestone below
          reflects the approved architecture sequence from initial project
          foundation through Firebase integration, hybrid AI, and release.
        </p>
      </div>

      <div className="mt-10 space-y-6">
        {DRAFT_MILESTONES.map((milestone) => {
          const isActive = milestone.status.startsWith('Active');
          const isCompleted = milestone.status === 'Completed';
          return (
            <article
              key={milestone.number}
              className={`rounded-3xl border p-6 sm:p-7 transition-colors ${
                isActive
                  ? 'border-[#1E3A8A]/45 bg-white shadow-sm'
                  : isCompleted
                    ? 'border-[#D7DFEA] bg-white/90 shadow-xs'
                    : 'border-[#D7DFEA] bg-[#F4F6F9]'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-medium tabular-nums text-[#B45309]">
                    Milestone {milestone.number}
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-[#0F172A] sm:text-2xl">
                    {milestone.title}
                  </h2>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  {isActive || isCompleted ? (
                    <>
                      <CheckCircle2
                        className={`h-4 w-4 ${isActive ? 'text-[#B45309]' : 'text-[#1E3A8A]'}`}
                        aria-hidden="true"
                      />
                      <span className={isActive ? 'text-[#B45309]' : 'text-[#1E3A8A]'}>
                        {milestone.status}
                      </span>
                    </>
                  ) : (
                    <>
                      <Clock
                        className="h-4 w-4 text-[#475569]"
                        aria-hidden="true"
                      />
                      <span className="text-[#475569]">{milestone.status}</span>
                    </>
                  )}
                </div>
              </div>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#475569]">
                {milestone.summary}
              </p>

              <div className="mt-5 border-t border-[#D7DFEA] pt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <ul className="grid grid-cols-1 gap-2 text-sm text-[#0F172A] sm:grid-cols-2 lg:flex-1">
                  {milestone.deliverables.map((item) => (
                    <li key={item} className="leading-snug">
                      · {item}
                    </li>
                  ))}
                </ul>

                {milestone.routeLink && (
                  <Link
                    to={milestone.routeLink.to}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    <span>{milestone.routeLink.label}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
