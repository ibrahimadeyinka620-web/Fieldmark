import { useEffect, useState } from 'react';
import {
  Briefcase,
  Compass,
  FolderKanban,
  Home,
  LayoutGrid,
  LogIn,
  Map,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useFirebase } from '../../app/FirebaseProvider';
import { PRIMARY_HEADER_CTA, ROUTES, TOP_NAV_ITEMS } from '../../config/navigation';
import { subscribeToUnreadNotificationCount } from '../../services/firebase/notifications';
import { BrandEmblem } from './BrandEmblem';

const NAV_ICON_MAP: Record<string, typeof Home> = {
  [ROUTES.HOME]: Home,
  [ROUTES.FIELDS]: LayoutGrid,
  [ROUTES.OPPORTUNITIES]: Briefcase,
  [ROUTES.DISCOVER]: Sparkles,
  [ROUTES.ROADMAP]: Map,
};

export function SidebarNav() {
  const { isAuthReady, currentUser, userAccount, roleStatus } = useFirebase();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!currentUser) {
      setUnreadCount(0);
      return;
    }
    return subscribeToUnreadNotificationCount(currentUser.uid, setUnreadCount);
  }, [currentUser]);

  const accountLabel =
    userAccount?.displayName ||
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    'Student Account';

  return (
    <aside
      aria-label="Primary sidebar"
      className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col bg-[#EEF2F7]/90 backdrop-blur-xl text-[#0F172A] border-r border-[#D7DFEA]"
    >
      <div className="flex h-16 items-center gap-3 border-b border-[#D7DFEA] px-5 shrink-0">
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-3 rounded-xl py-1 focus-visible:outline-[#1E3A8A]"
        >
          <BrandEmblem className="h-8 w-8 shrink-0" />
          <div className="leading-tight">
            <span className="block font-serif text-lg font-semibold tracking-tight text-[#111E33]">
              Fieldmark
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-widest text-[#B45309]">
              OAU Discovery
            </span>
          </div>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 py-6 space-y-7">
        <div>
          <p className="px-3 font-mono text-[10px] font-medium uppercase tracking-widest text-[#475569]">
            Explore
          </p>
          <nav aria-label="Primary navigation" className="mt-2.5 space-y-1">
            {TOP_NAV_ITEMS.map((item) => {
              const Icon = NAV_ICON_MAP[item.to] ?? Compass;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 studio-ease ${
                      isActive
                        ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                        : 'text-[#475569] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]'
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
                      <span className="truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {isAuthReady && currentUser ? (
          <div>
            <p className="px-3 font-mono text-[10px] font-medium uppercase tracking-widest text-[#475569]">
              Personal Workspace
            </p>
            <nav aria-label="Student workspace navigation" className="mt-2.5 space-y-1">
              <NavLink
                to={ROUTES.WORKSPACE}
                className={({ isActive }) =>
                  `flex min-h-[42px] items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 studio-ease ${
                    isActive
                      ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                      : 'text-[#475569] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 truncate">
                      <FolderKanban
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">Workspace</span>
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

              <NavLink
                to={ROUTES.PROFILE}
                className={({ isActive }) =>
                  `flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 studio-ease ${
                    isActive
                      ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                      : 'text-[#475569] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <UserIcon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">Profile & Interests</span>
                  </>
                )}
              </NavLink>
            </nav>
          </div>
        ) : (
          <div className="px-0.5">
            <Link
              to={PRIMARY_HEADER_CTA.to}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1E40AF] transition-colors duration-150"
            >
              <LogIn className="h-4 w-4 shrink-0 text-[#FDE68A]" aria-hidden="true" />
              <span>{PRIMARY_HEADER_CTA.label}</span>
            </Link>
          </div>
        )}

        {isAuthReady &&
          currentUser &&
          (roleStatus.organiserStatus === 'active' || roleStatus.isAdmin) && (
            <div>
              <p className="px-3 font-mono text-[10px] font-medium uppercase tracking-widest text-[#475569]">
                Assigned Portals
              </p>
              <nav aria-label="Role portal navigation" className="mt-2.5 space-y-1">
                {roleStatus.organiserStatus === 'active' && (
                  <NavLink
                    to={ROUTES.ORGANISER}
                    className={({ isActive }) =>
                      `flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 studio-ease ${
                        isActive
                          ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                          : 'text-[#475569] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Briefcase
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">Organiser Portal</span>
                      </>
                    )}
                  </NavLink>
                )}

                {roleStatus.isAdmin && (
                  <NavLink
                    to={ROUTES.ADMIN}
                    className={({ isActive }) =>
                      `flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 studio-ease ${
                        isActive
                          ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm'
                          : 'text-[#475569] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <ShieldCheck
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#FDE68A]' : 'text-[#1E3A8A]/75'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">Admin & Moderation</span>
                      </>
                    )}
                  </NavLink>
                )}
              </nav>
            </div>
          )}
      </div>

      <div className="border-t border-[#D7DFEA] p-3.5">
        {isAuthReady && currentUser ? (
          <div className="rounded-2xl border border-[#D7DFEA] bg-white/90 px-3.5 py-3 shadow-2xs space-y-0.5">
            <p className="font-semibold text-xs text-[#0F172A] truncate">{accountLabel}</p>
            <p className="font-mono text-[11px] text-[#475569]">
              Signed-in student session
            </p>
          </div>
        ) : (
          <p className="px-1 text-xs leading-relaxed text-[#475569]">
            Student-first campus discovery · Obafemi Awolowo University
          </p>
        )}
      </div>
    </aside>
  );
}
