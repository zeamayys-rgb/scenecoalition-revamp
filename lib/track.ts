import type { TrackEvent } from './analytics';

// Browser side of first-party analytics: fire-and-forget, survives page unloads, never throws.
export function track(...events: TrackEvent[]) {
  try { navigator.sendBeacon('/api/track', JSON.stringify(events)); } catch { /* blocked or unsupported: not counted */ }
}
