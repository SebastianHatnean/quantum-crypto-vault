// Session-timeout constants shared between useIdleTimer and SessionTimeoutModal.
// Both values define the full inactivity-to-logout window:
//   user goes idle → IDLE_TIMEOUT_MS passes → modal shows → COUNTDOWN_SECONDS counts to 0 → logout
// Change both together or the warning window will exceed (or be shorter than) the idle period.

export const SESSION_IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
export const SESSION_COUNTDOWN_SECONDS = 60;
