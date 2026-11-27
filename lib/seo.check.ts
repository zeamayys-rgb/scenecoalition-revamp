// Self-check for structured data: npx tsx lib/seo.check.ts
import assert from 'node:assert/strict';
import type { Item } from '@/payload-types';
import { itemJsonLd, jsonLdString } from './seo';

const base = { id: 1, title: 'T', summary: 'S', slug: 't', publishedAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-02T00:00:00Z', createdAt: '', type: { slug: 'press-release' } } as unknown as Item;
const crumbs = [{ name: 'Knowledge Hub', url: 'https://x/knowledge-hub' }];
const types = (i: Item) => (itemJsonLd(i, 'https://x/a', 'https://x', crumbs)['@graph'] as { '@type': string }[]).map((g) => g['@type']);

assert.deepEqual(types({ ...base, template: 'article' }), ['BreadcrumbList', 'NewsArticle']);
assert.deepEqual(types({ ...base, template: 'article', type: { slug: 'blog' } } as never), ['BreadcrumbList', 'Article']);
assert.deepEqual(types({ ...base, template: 'publication' }), ['BreadcrumbList'], 'no invented schema for other templates');
assert.deepEqual(types({ ...base, template: 'event' }), ['BreadcrumbList'], 'an event without a date gets no Event');

const ev = (extra: Partial<Item>) => (itemJsonLd({ ...base, template: 'event', startsAt: '2026-03-01T02:00:00Z', ...extra } as Item, 'https://x/e', 'https://x', crumbs)['@graph'] as Record<string, unknown>[])[1];
assert.match(String(ev({ venue: 'Online' }).eventAttendanceMode), /Online/);
assert.match(String(ev({ venue: 'Jakarta' }).eventAttendanceMode), /Offline/);
assert.match(String(ev({ venue: 'Jakarta', onlineUrl: 'https://zoom.us/x' }).eventAttendanceMode), /Mixed/);
assert.ok(!jsonLdString({ t: '</script><script>alert(1)</script>' }).includes('</script>'), 'cannot close the script tag');
console.log('seo rules: ok');
