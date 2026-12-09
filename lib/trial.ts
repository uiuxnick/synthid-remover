/**
 * Guest allowance for the in-browser trial: TRIAL_LIMIT images per calendar day (local time).
 * Soft, client-side gate in localStorage. It limits casual use and nudges signups, but it is NOT a
 * security control: the in-browser trial never touches the server. Direct calls to /api/process are
 * capped separately on the server per IP (AppConfig.anonTrialRuns per 24 hours).
 */
const KEY = 'sr_trial_day_v2';
/** Images a guest may run per day in the browser. null = unlimited (current setting). */
export const TRIAL_LIMIT: number | null = null;

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

function read(): { day: string; runs: number } {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    if (v && v.day === today() && Number.isFinite(v.runs)) return { day: v.day, runs: Math.max(0, Math.floor(v.runs)) };
  } catch {
    /* missing or corrupt: start the day fresh */
  }
  return { day: today(), runs: 0 };
}

/** Runs used today. Resets automatically when the date changes. */
export function getTrialRuns(): number {
  return read().runs;
}

export function trialRunsLeft(): number {
  return TRIAL_LIMIT === null ? Infinity : Math.max(0, TRIAL_LIMIT - getTrialRuns());
}

export function recordTrialRun(): number {
  const next = { day: today(), runs: read().runs + 1 };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable (private mode): allow the run, nothing to persist */
  }
  return next.runs;
}
