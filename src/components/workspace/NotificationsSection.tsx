import { ArrowRight, Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/navigation';
import {
  formatNotificationTypeLabel,
  sanitizeNotificationLinkPath,
} from '../../services/firebase/notificationAndReportValidation';
import { formatWatDateTime } from '../../services/firebase/opportunityValidation';
import { StudentNotificationRecord } from '../../types/notification';

interface NotificationsSectionProps {
  notifications: StudentNotificationRecord[];
  inAppEnabled: boolean;
  emailEnabled: boolean;
  busyKey: string | null;
  onMarkRead: (notificationId: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onDismiss: (notificationId: string) => Promise<void>;
}

export function NotificationsSection({
  notifications,
  inAppEnabled,
  emailEnabled,
  busyKey,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
}: NotificationsSectionProps) {
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <section
      id="notifications"
      aria-labelledby="workspace-notifications-heading"
      className="scroll-mt-24 rounded-3xl border border-[#D7DFEA] bg-white p-6 sm:p-8 shadow-sm shadow-[#1E3A8A]/[0.03]"
    >
      <div className="flex flex-col gap-4 border-b border-[#D7DFEA] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#B45309]">
            Milestone 7 · Preference-Controlled Inbox
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <h2
              id="workspace-notifications-heading"
              className="font-serif text-2xl font-semibold text-[#0F172A]"
            >
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="font-mono text-xs font-semibold tabular-nums text-[#B45309]">
                · {unreadCount} unread
              </span>
            )}
          </div>
          <p className="mt-2 max-w-2xl text-sm text-[#475569]">
            Updates for matching interests, upcoming deadlines, significant
            saved/interested opportunity changes, and experience submission
            reviews. In-app delivery is{' '}
            <strong className="text-[#0F172A]">
              {inAppEnabled ? 'enabled' : 'disabled'}
            </strong>
            ; email delivery is{' '}
            <strong className="text-[#0F172A]">
              {emailEnabled ? 'enabled' : 'disabled'}
            </strong>{' '}
            in{' '}
            <Link to={ROUTES.PROFILE} className="underline text-[#1E3A8A]">
              Profile
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              disabled={busyKey === 'notif:mark-all'}
              onClick={() => void onMarkAllRead()}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-[#F4F6F9] px-4 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] disabled:opacity-60 transition-colors duration-150"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {busyKey === 'notif:mark-all' ? 'Marking...' : 'Mark all read'}
              </span>
            </button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#D7DFEA] bg-[#E8EDF4]/70 p-6">
          <div className="flex items-start gap-3">
            <Bell
              className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A8A]"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                No notifications yet
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                {inAppEnabled
                  ? 'When new opportunities match your selected interests, deadlines approach, or administrators review your experience submissions, updates will appear here.'
                  : 'In-app notifications are currently turned off in your Profile preferences. Enable them anytime to receive workspace updates.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {notifications.map((item) => {
            const safeLink =
              sanitizeNotificationLinkPath(item.linkPath) ?? ROUTES.WORKSPACE;
            const isMarking = busyKey === `notif:read:${item.id}`;
            const isDismissing = busyKey === `notif:dismiss:${item.id}`;

            return (
              <li
                key={item.id}
                className={`rounded-2xl border p-5 transition-colors duration-150 ${
                  item.read
                    ? 'border-[#D7DFEA] bg-[#F4F6F9]/85'
                    : 'border-[#1E3A8A]/35 bg-[#E8EDF4]/70'
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono uppercase tracking-wider text-[#B45309]">
                        {formatNotificationTypeLabel(item.type)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#475569]">
                        {formatWatDateTime(item.createdAt)}
                      </span>
                      {!item.read && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#1E3A8A]">
                            Unread
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2 font-serif text-lg font-semibold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                      {item.body}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <Link
                        to={safeLink}
                        className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E8EDF4] transition-colors duration-150"
                      >
                        <span>Open destination</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>

                      {!item.read && (
                        <button
                          type="button"
                          disabled={isMarking || isDismissing}
                          onClick={() => void onMarkRead(item.id)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#E8EDF4] disabled:opacity-60 transition-colors duration-150"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isMarking ? 'Saving...' : 'Mark read'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isDismissing || isMarking}
                        onClick={() => void onDismiss(item.id)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-medium text-[#B45309] hover:bg-[#FFFBEB] disabled:opacity-60 transition-colors duration-150"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isDismissing ? 'Dismissing...' : 'Dismiss'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
