import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../config/navigation';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#D7DFEA] bg-white p-8 sm:p-10 shadow-xs">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
          404 · Route Not Found
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
          We could not find that Fieldmark page.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#475569]">
          The link may be outdated or mistyped. Return to the public discovery
          home, explore starting fields, or browse the Opportunities Directory
          below.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <Link
            to={ROUTES.HOME}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#1E40AF] transition-colors duration-150 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            to={ROUTES.FIELDS}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#D7DFEA] bg-[#F4F6F9] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap"
          >
            Explore Fields
          </Link>
          <Link
            to={ROUTES.OPPORTUNITIES}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#D7DFEA] bg-[#F4F6F9] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap"
          >
            Opportunities Directory
          </Link>
        </div>
      </div>
    </div>
  );
}
