"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Bell, Check, ShieldAlert } from "lucide-react";

import { CEFI_INSIGHTS } from "../data/dashboardData";

const IMPORTANT_ALERTS = CEFI_INSIGHTS.filter(
  (item) => item.priority === "High" || item.priority === "Medium"
);

interface ImportantNotificationsProps {
  /** Optional callback to highlight the CeFi Controls panel when an alert is clicked. */
  onSelectCefi?: () => void;
}

/**
 * Header notification trigger and dropdown surfacing High & Medium priority
 * CeFi governance alerts right at the top of the dashboard.
 */
export function ImportantNotifications({
  onSelectCefi,
}: ImportantNotificationsProps) {
  const [open, setOpen] = useState(false);
  const [acknowledgedIds, setAcknowledgedIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = IMPORTANT_ALERTS.filter(
    (alert) => !acknowledgedIds.includes(alert.id)
  );
  const highPriorityCount = unreadAlerts.filter(
    (alert) => alert.priority === "High"
  ).length;

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function acknowledgeAll() {
    setAcknowledgedIds(IMPORTANT_ALERTS.map((item) => item.id));
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Important notifications (${unreadAlerts.length} unread)`}
        className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-2xs transition-colors hover:border-neutral-300 hover:bg-neutral-50"
      >
        <span className="relative flex items-center">
          <Bell className="h-4 w-4 text-[#111B2E]" aria-hidden="true" />
          {unreadAlerts.length > 0 && (
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-rose-600 ring-2 ring-white" />
          )}
        </span>

        <span>
          {highPriorityCount > 0
            ? `${highPriorityCount} High Priority`
            : unreadAlerts.length > 0
              ? `${unreadAlerts.length} Alerts`
              : "All Clear"}
        </span>

        {unreadAlerts.length > 0 && (
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
              highPriorityCount > 0
                ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
            }`}
          >
            {unreadAlerts.length}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Important treasury notifications"
          className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-neutral-950">
                Important Notifications
              </h2>
              <p className="text-[11px] text-neutral-500">
                Actionable CeFi governance &amp; risk alerts
              </p>
            </div>
            {unreadAlerts.length > 0 && (
              <button
                type="button"
                onClick={acknowledgeAll}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#111B2E] transition-colors hover:bg-neutral-100"
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="mt-3 space-y-2.5">
            {IMPORTANT_ALERTS.map((alert) => {
              const isRead = acknowledgedIds.includes(alert.id);
              const isHigh = alert.priority === "High";
              return (
                <a
                  key={alert.id}
                  href="#cefi-insights"
                  onClick={(e) => {
                    if (!isRead) {
                      setAcknowledgedIds((prev) => [...prev, alert.id]);
                    }
                    setOpen(false);
                    if (onSelectCefi) {
                      e.preventDefault();
                      onSelectCefi();
                    }
                  }}
                  className={`block rounded-xl border p-3 transition-colors ${
                    isRead
                      ? "border-neutral-100 bg-neutral-50/50 opacity-70 hover:opacity-100"
                      : isHigh
                        ? "border-rose-200 bg-rose-50/40 hover:bg-rose-50/70"
                        : "border-amber-200/80 bg-amber-50/35 hover:bg-amber-50/65"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-medium tracking-wider text-neutral-500 uppercase">
                      {alert.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        isHigh
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isHigh ? (
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      )}
                      {alert.priority}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-neutral-950">
                    {alert.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-600">
                    {alert.summary}
                  </p>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
