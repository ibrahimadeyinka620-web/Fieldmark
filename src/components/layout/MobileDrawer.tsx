import { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Compass,
  FolderKanban,
  Home,
  LayoutGrid,
  LogOut,
  Map,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useFirebase } from '../../app/FirebaseProvider';
import { PRIMARY_HEADER_CTA, ROUTES, TOP_NAV_ITEMS } from '../../config/navigation';
import { logoutStudent } from '../../services/firebase/auth';
import { subscribeToUnreadNotificationCount } from '../../services/firebase/notifications';
import { BrandEmblem } from './BrandEmblem';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

const NAV_ICON_MAP: Record<string, typeof Home> = {
  [ROUTES.HOME]: Home,
  [ROUTES.FIELDS]: LayoutGrid,
  [ROUTES.OPPORTUNITIES]: Briefcase,
  [ROUTES.DISCOVER]: Sparkles,
  [ROUTES.ROADMAP]: Map,
};

export function MobileDrawer({ isOpen, onClose, triggerRef }: MobileDrawerProps) {
  const { isAuthReady, currentUser, userAccount, roleStatus } = useFirebase();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!currentUser) {
      setUnreadCount(0);
      return;
    }
    return subscribeToUnreadNotificationCount(currentUser.uid, setUnreadCount);
  }, [currentUser]);

  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();

      const getFocusableElements = (): HTMLElement[] => {
        if (!drawerRef.current) {
          return [];
        }
        return Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
          return;
        }

        if (event.key === 'Tab') {
          const focusables = getFocusableElements();
          if (focusables.length === 0) {
            event.preventDefault();
            return;
          }

          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const active = document.activeElement as HTMLElement | null;
          const isInsideDrawer = Boolean(active && drawerRef.current?.contains(active));

          if (event.shiftKey) {
            if (!isInsideDrawer || active === first) {
              event.preventDefault();
              last.focus();
            }
          } else if (!isInsideDrawer || active === last) {
            event.preventDefault();
            first.focus();
          }
        }
      };

      const handleFocusIn = (event: FocusEvent) => {
        const target = event.target as Node | null;
        if (drawerRef.current && target && !drawerRef.current.contains(target)) {
          const focusables = getFocusableElements();
          (closeButtonRef.current ?? focusables[0])?.focus();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('focusin', handleFocusIn);
      document.body.style.overflow = 'hidden';

      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('focusin', handleFocusIn);
        document.body.style.overflow = '';
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) {
    return null;
  }

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutStudent();
      onClose();
      navigate(ROUTES.HOME, { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const accountLabel =
    userAccount?.displayName ||
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    'Account';

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div
        className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <nav
        ref={drawerRef}
        className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-[#F4F6F9] text-[#0F172A] border-l border-[#D7DFEA] px-5 py-5 shadow-2xl overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-[#D7DFEA] pb-4">
          <div className="flex items-center gap-2.5">
            <BrandEmblem className="h-7 w-7 shrink-0" />
            <span className="font-serif text-lg font-semibold text-[#111E33]">
              Fieldmark
            </span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#111E33] hover:bg-[#E8EDF4] transition-colors duration-150"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-5 flex flex-col gap-1">
          {TOP_NAV_ITEMS.map((item) => {
            const Icon = NAV_ICON_MAP[item.to] ?? Compass;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                        : 'text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>

        {isAuthReady && currentUser && (
          <div className="mt-6 border-t border-[#D7DFEA] pt-5">
            <p className="px-3.5 font-mono text-xs uppercase tracking-wider text-[#B45309] truncate">
              {accountLabel}
            </p>
            <ul className="mt-2.5 flex flex-col gap-1">
              <li>
                <NavLink
                  to={ROUTES.WORKSPACE}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center justify-between px-3.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                        : 'text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <FolderKanban
                          className={`h-4 w-4 ${
                            isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                          }`}
                          aria-hidden="true"
                        />
                        <span>Student Workspace</span>
                      </span>
                      {unreadCount > 0 && (
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            isActive ? 'text-[#FDE68A]' : 'text-[#B45309]'
                          }`}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
              <li>
                <NavLink
                  to={`${ROUTES.WORKSPACE}#notifications`}
                  onClick={onClose}
                  className="flex min-h-[44px] items-center justify-between px-3.5 rounded-xl text-sm font-medium text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A] transition-colors duration-150"
                >
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#B45309]">
                      {unreadCount}
                    </span>
                  )}
                </NavLink>
              </li>
              <li>
                <NavLink
                  to={ROUTES.PROFILE}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                        : 'text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <UserIcon
                        className={`h-4 w-4 ${
                          isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                        }`}
                        aria-hidden="true"
                      />
                      <span>Profile & Interests</span>
                    </>
                  )}
                </NavLink>
              </li>
              {roleStatus.organiserStatus === 'active' && (
                <li>
                  <NavLink
                    to={ROUTES.ORGANISER}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                          : 'text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Briefcase
                          className={`h-4 w-4 ${
                            isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                          }`}
                          aria-hidden="true"
                        />
                        <span>Organiser Portal</span>
                      </>
                    )}
                  </NavLink>
                </li>
              )}
              {roleStatus.isAdmin && (
                <li>
                  <NavLink
                    to={ROUTES.ADMIN}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                          : 'text-[#475569] hover:bg-[#E8EDF4] hover:text-[#0F172A]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <ShieldCheck
                          className={`h-4 w-4 ${
                            isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                          }`}
                          aria-hidden="true"
                        />
                        <span>Admin & Moderation</span>
                      </>
                    )}
                  </NavLink>
                </li>
              )}
            </ul>
          </div>
        )}

        <div className="mt-auto border-t border-[#D7DFEA] pt-5">
          {isAuthReady && currentUser ? (
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleLogout}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2.5 text-sm font-semibold text-[#B45309] hover:bg-[#FFFBEB] disabled:opacity-60 transition-colors duration-150"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{isLoggingOut ? 'Logging out...' : 'Log out'}</span>
            </button>
          ) : (
            <NavLink
              to={PRIMARY_HEADER_CTA.to}
              onClick={onClose}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1E40AF] transition-colors duration-150"
            >
              {PRIMARY_HEADER_CTA.label}
            </NavLink>
          )}
          <p className="mt-3 text-xs text-[#475569]">
            Fieldmark · Obafemi Awolowo University
          </p>
        </div>
      </nav>
    </div>
  );
}
