import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useAuth } from "../features/auth/useAuth";
import { SESSION_COUNTDOWN_SECONDS } from "../constants/session";

interface Props {
  // Called when the user chooses to continue — hides the modal and resets the idle timer
  onContinue: () => void;
}

// Shows a countdown warning when the user has been idle for too long.
// Auto-logs out when the countdown reaches zero.
// Fully keyboard-accessible: focus is trapped inside the dialog, Escape continues the session.
export default function SessionTimeoutModal({ onContinue }: Props) {
  const [countdown, setCountdown] = useState(SESSION_COUNTDOWN_SECONDS);
  const { logout } = useAuth();
  const continueButtonRef = useRef<HTMLButtonElement>(null);
  const logoutButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Move focus into the modal when it appears
  useEffect(() => {
    continueButtonRef.current?.focus();
  }, []);

  // Trap Tab / Shift+Tab focus cycling within the dialog so focus never escapes to the page behind
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    function trapFocus(e: globalThis.KeyboardEvent): void {
      if (e.key !== "Tab") return;
      const focusable = Array.from(
        dialog!.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute("disabled"));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    dialog.addEventListener("keydown", trapFocus);
    return () => dialog.removeEventListener("keydown", trapFocus);
  }, []);

  // Tick the countdown; auto-logout at zero
  useEffect(() => {
    if (countdown <= 0) {
      void logout();
      return;
    }

    const tick = setTimeout(() => setCountdown((c) => c - 1), 1_000);
    return () => clearTimeout(tick);
  }, [countdown, logout]);

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>): void {
    if (e.key === "Escape") onContinue();
  }

  return (
    // Semi-transparent overlay; keyboard events (Escape) handled at overlay level
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4"
      onKeyDown={handleKeyDown}
    >
      {/* Visually-hidden live region so screen readers announce the countdown each second */}
      <span aria-live="assertive" aria-atomic="true" className="sr-only">
        {`Session expiring in ${countdown} seconds`}
      </span>

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="timeout-title"
        aria-describedby="timeout-desc"
        className="bg-gray-800 border border-gray-600 rounded-xl p-6 w-full max-w-sm shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="text-yellow-400 text-xl" aria-hidden="true">⚠</span>
          <h2 id="timeout-title" className="text-lg font-semibold text-gray-100">
            Session Expiring
          </h2>
        </div>

        <p id="timeout-desc" className="text-gray-300 text-sm mb-6">
          You will be logged out in{" "}
          {/* aria-hidden so the countdown number isn't double-announced (live region above handles it) */}
          <span className="text-cyan-400 font-bold text-lg tabular-nums" aria-hidden="true">
            {countdown}
          </span>{" "}
          seconds due to inactivity.
        </p>

        <div className="flex gap-3">
          <button
            ref={continueButtonRef}
            onClick={onContinue}
            className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-gray-900 font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Continue Session
          </button>
          <button
            ref={logoutButtonRef}
            onClick={() => void logout()}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
