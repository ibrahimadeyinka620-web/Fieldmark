import { ReactNode, useState } from 'react';
import { ArrowRight, RefreshCw, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFirebase } from '../../app/FirebaseProvider';
import { ROUTES } from '../../config/navigation';
import { evaluateRoleGate } from '../../services/firebase/roleHelpers';

interface RoleGuardProps {
  requiredRole: 'admin' | 'active-organiser';
  children: ReactNode;
}

export function RoleGuard({ requiredRole, children }: RoleGuardProps) {
  const { currentUser, isProfileLoading, roleStatus, refreshProfile } = useFirebase();
  const [isRetrying, setIsRetrying] = useState(false);

  const decision = evaluateRoleGate(requiredRole, roleStatus, isProfileLoading);

  if (decision === 'loading') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div
          role="status"
          aria-live="polite"
          className="rounded-3xl border border-[#D7DFEA] bg-white p-8 shadow-xs"
        >
          <p className="font-mono text-xs uppercase tracking-wider text-[#B45309]">
            Permission Check
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#0F172A]">
            Verifying account permissions...
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Confirming backend role assignments before loading this portal.
          </p>
        </div>
      </div>
    );
  }

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await refreshProfile();
    } finally {
      setIsRetrying(false);
    }
  };

  if (decision === 'error') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <section
          aria-labelledby="role-error-heading"
          role="alert"
          className="rounded-3xl border border-[#B45309]/35 bg-white p-7 sm:p-9 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-1 h-6 w-6 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#B45309]">
                Fail-Closed Guard · Permission Lookup Failed
              </p>
              <h1
                id="role-error-heading"
                className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl"
              >
                Unable to verify account permissions
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569]">
                A temporary network or Firestore error prevented Fieldmark
                from confirming your backend role status. Access remains blocked
                until your permissions can be verified.
              </p>
              {roleStatus.errorMessage && (
                <p className="mt-2 text-xs text-[#475569]">
                  Details: {roleStatus.errorMessage}
                </p>
              )}
              {currentUser?.uid && (
                <p className="mt-2 font-mono text-xs text-[#475569] break-all">
                  Signed-in UID: {currentUser.uid} · Lookup state:{' '}
                  {roleStatus.verificationState}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  disabled={isRetrying}
                  onClick={handleRetry}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors duration-150 whitespace-nowrap"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isRetrying
                      ? 'Retrying permission check...'
                      : 'Retry permission check'}
                  </span>
                </button>
                <Link
                  to={ROUTES.WORKSPACE}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Go to Student Workspace</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (decision === 'deny-admin') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <section
          aria-labelledby="admin-denied-heading"
          className="rounded-3xl border border-[#D7DFEA] bg-white p-7 sm:p-9 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-1 h-6 w-6 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#B45309]">
                Restricted Route · Backend Role Required
              </p>
              <h1
                id="admin-denied-heading"
                className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl"
              >
                Administrator access required
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569]">
                Your account is currently signed in without an administrator role
                record in <span className="font-mono text-xs text-[#0F172A]">admins/{'{uid}'}</span>.
                Administrator privileges are assigned on the backend and cannot be
                requested or toggled from the browser.
              </p>
              {currentUser?.uid && (
                <p className="mt-2 font-mono text-xs text-[#475569] break-all">
                  Signed-in UID: {currentUser.uid} · Admin:{' '}
                  {roleStatus.isAdmin ? 'yes' : 'no'} · Organiser:{' '}
                  {roleStatus.organiserStatus}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  disabled={isRetrying}
                  onClick={handleRetry}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors duration-150 whitespace-nowrap"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isRetrying ? 'Checking permissions...' : 'Recheck permissions'}
                  </span>
                </button>
                <Link
                  to={ROUTES.WORKSPACE}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Go to Student Workspace</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTES.FIELDS}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Explore Fields</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (
    decision === 'deny-organiser-suspended' ||
    decision === 'deny-organiser-missing'
  ) {
    const isSuspended = decision === 'deny-organiser-suspended';

    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <section
          aria-labelledby="organiser-denied-heading"
          className="rounded-3xl border border-[#D7DFEA] bg-white p-7 sm:p-9 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-1 h-6 w-6 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#B45309]">
                {isSuspended
                  ? 'Organiser Status · Suspended'
                  : 'Restricted Route · Organiser Role Required'}
              </p>
              <h1
                id="organiser-denied-heading"
                className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl"
              >
                {isSuspended
                  ? 'Organiser access suspended'
                  : 'Active organiser access required'}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569]">
                {isSuspended
                  ? 'Your organiser account is currently marked as suspended. Suspended organisers cannot access unpublished opportunity drafts or publish new campus listings until reinstated by an administrator.'
                  : 'Organiser permissions are granted by an administrator in Cloud Firestore and cannot be self-assigned through student registration. Ordinary student accounts remain active for browsing, profile setup, and participation.'}
              </p>
              {currentUser?.uid && (
                <p className="mt-2 font-mono text-xs text-[#475569] break-all">
                  Signed-in UID: {currentUser.uid} · Admin:{' '}
                  {roleStatus.isAdmin ? 'yes' : 'no'} · Organiser:{' '}
                  {roleStatus.organiserStatus}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  disabled={isRetrying}
                  onClick={handleRetry}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors duration-150 whitespace-nowrap"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isRetrying ? 'Checking permissions...' : 'Recheck permissions'}
                  </span>
                </button>
                {roleStatus.isAdmin && !isSuspended && (
                  <Link
                    to={ROUTES.ADMIN}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1E3A8A] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap"
                  >
                    <span>Open Admin &amp; Moderation</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
                <Link
                  to={ROUTES.WORKSPACE}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Go to Student Workspace</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTES.OPPORTUNITIES}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#E8EDF4] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Browse Opportunities</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return <>{children}</>;
}
