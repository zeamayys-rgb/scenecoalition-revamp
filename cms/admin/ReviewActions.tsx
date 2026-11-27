'use client';

import { Button, toast } from '@payloadcms/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Action } from '../workflow';

const LABEL: Record<Action, string> = {
  submit: 'Submit for review',
  approve: 'Approve',
  request_changes: 'Request changes',
  comment: 'Add comment',
  publish_override: 'Publish without approval',
};

export default function ReviewActions({ id, actions }: { id: number; actions: Action[] }) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action: Action) => {
    if (action === 'publish_override' && !confirm('Publish this version without approval? Your reason is recorded in the audit log.')) return;
    setBusy(true);
    const res = await fetch(`/api/items/${id}/review`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, note }) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return toast.error(json.error ?? 'That did not work.');
    toast.success('Done.');
    setNote('');
    router.refresh();
  };

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <label htmlFor="review-note" style={{ fontWeight: 600 }}>Comment</label>
      <textarea
        id="review-note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={4}
        aria-describedby="review-note-help"
        style={{ width: '100%', padding: 8, font: 'inherit', background: 'var(--theme-input-bg)', color: 'var(--theme-text)', border: '1px solid var(--theme-elevation-150)', borderRadius: 'var(--style-radius-s)' }}
      />
      <p id="review-note-help" style={{ margin: 0, fontSize: 13, color: 'var(--theme-elevation-500)' }}>
        Needed to request changes or to publish without approval (give the reason). Optional for the other steps.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {[...actions, 'comment' as const].map((a, i) => (
          <Button key={a} buttonStyle={i === 0 ? 'primary' : 'secondary'} margin={false} disabled={busy} onClick={() => run(a)}>{LABEL[a]}</Button>
        ))}
      </div>
    </div>
  );
}
