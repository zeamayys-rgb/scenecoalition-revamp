'use client';

import { useState } from 'react';

// Temporary maintenance notice. Delete this file and its use in Shell when the update ships.
// ponytail: dismissal is per page load, no localStorage — add one if repeat visitors complain.
export default function MaintenanceBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return <div className="notice-banner" role="status">
    <p>This website is currently under maintenance. For inquiries, please contact <a href="mailto:info@scenecoalition.org">info@scenecoalition.org</a></p>
    <button type="button" aria-label="Dismiss notice" onClick={() => setDismissed(true)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </button>
  </div>;
}
