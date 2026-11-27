// Self-check for the review rules: npx tsx cms/workflow.check.ts
import assert from 'node:assert/strict';
import { contentHash, refuse } from './workflow';

const c = { role: 'contributor' as const, edited: true };
const r = { role: 'reviewer' as const, edited: false };
const rEdited = { role: 'reviewer' as const, edited: true };
const a = { role: 'admin' as const, edited: false };

assert.equal(refuse('submit', c, 'draft'), null);
assert.equal(refuse('submit', c, 'changes_requested'), null);
assert.ok(refuse('submit', c, 'in_review'));
assert.ok(refuse('approve', c, 'in_review'), 'contributors cannot approve');
assert.ok(refuse('approve', rEdited, 'in_review'), 'an editor cannot approve their own version');
assert.equal(refuse('approve', r, 'in_review'), null);
assert.ok(refuse('approve', r, 'draft'), 'approve needs a submission');
assert.equal(refuse('request_changes', r, 'approved'), null);
assert.ok(refuse('request_changes', c, 'in_review'));
assert.ok(refuse('publish_override', r));
assert.equal(refuse('publish_override', a), null);
assert.equal(refuse('comment', c), null);

// The fingerprint ignores workflow fields, key order, empty values and populated vs plain relationships.
const doc = { id: 1, createdAt: '0', title: 'T', summary: 'S', topics: [3], agenda: [{ id: 'x', title: 'A' }], review: { status: 'draft' }, _status: 'draft', updatedAt: '1' };
assert.equal(contentHash(doc), contentHash({ summary: 'S', title: 'T', topics: [{ id: 3, name: 'MRV', createdAt: 'z' }], agenda: [{ title: 'A', id: 'x' }], venue: null, related: [], review: { status: 'approved' }, _status: 'published' }));
assert.notEqual(contentHash(doc), contentHash({ ...doc, title: 'T2' }));
assert.notEqual(contentHash(doc), contentHash({ ...doc, agenda: [{ id: 'x', title: 'B' }] }));
console.log('workflow rules: ok');
