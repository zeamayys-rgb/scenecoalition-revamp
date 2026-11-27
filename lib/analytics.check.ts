// Self-check for analytics clean-up rules: npx tsx lib/analytics.check.ts
import assert from 'node:assert/strict';
import { cleanEvent, cleanTerm, dayOf, isBot } from './analytics';

assert.equal(cleanTerm('  Carbon   MARKETS '), 'carbon markets');
assert.equal(cleanTerm('jane.doe@example.org'), null, 'emails are dropped');
assert.equal(cleanTerm('call +62 812 3456 7890'), null, 'phone numbers are dropped');
assert.equal(cleanTerm('mrv 2024'), 'mrv 2024', 'a year is fine');
assert.equal(cleanTerm('x'.repeat(200))?.length, 80);
assert.equal(cleanEvent({ m: 'pageview', k: '/knowledge-hub/articles/a-b' })?.k, '/knowledge-hub/articles/a-b');
assert.equal(cleanEvent({ m: 'pageview', k: 'https://evil.example/' }), null);
assert.equal(cleanEvent({ m: 'nope', k: 'x' }), null);
assert.equal(cleanEvent({ m: 'outbound', k: 'https://wri.org/page?email=a@b.c#x' })?.k, 'https://wri.org/page', 'query strings are cut');
assert.equal(cleanEvent({ m: 'filter', k: 'topic=mrv' })?.k, 'topic=mrv');
assert.equal(cleanEvent({ m: 'filter', k: 'topic=<script>' }), null);
assert.equal(cleanEvent({ m: 'landing', k: 'Google.com' })?.k, 'google.com');
assert.equal(cleanEvent({ m: 'search', k: 'a@b.co' }), null);
assert.equal(cleanEvent({ m: 'video_play', k: 'abc', item: -3 })?.item, undefined);
assert.equal(dayOf(new Date('2026-01-01T18:00:00Z')), '2026-01-02', 'days follow Jakarta time');
assert.ok(isBot('Googlebot/2.1') && isBot(null) && !isBot('Mozilla/5.0 (Macintosh) Safari/605'));
console.log('analytics rules: ok');
