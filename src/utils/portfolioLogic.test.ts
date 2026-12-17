import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveEntry } from './entry';

test('cybersecurity bookmarks preserve query and fragment without capturing project routes', () => {
  const resolve = (path: string) => resolveEntry(new URL(path, 'https://example.org'));
  assert.deepEqual(resolve('/cyb.htm?from=cv#projects'), {
    cyber: true, redirect: '/cybersecurity?from=cv#projects'
  });
  assert.equal(resolve('/cybersecurity/').cyber, true);
  assert.equal(resolve('/projects/cybersecurity').cyber, false);
});
import {
  PROJECTS,
  parseRoute,
  filterProjects,
  getProjectBySlug,
  getAdjacentProjects,
  getVoideChillerTelemetry,
  simulateJarvisRouting,
  validateContactInquiry,
  GETFORM_ENDPOINT
} from './portfolioLogic';
import { EXPLORATION_DOMAINS, CAPABILITY_GROUPS } from '../data/domainsAndCapabilities';
import { EXPERIENCE_ENTRIES, ENGINEERING_NOTES } from '../data/experienceAndNotes';

test('parseRoute resolves all required portfolio routes accurately', () => {
  assert.deepEqual(parseRoute('/'), { page: 'home' });
  assert.deepEqual(parseRoute('/projects'), { page: 'projects' });
  assert.deepEqual(parseRoute('/projects/orion-x-r1'), {
    page: 'project-detail',
    slug: 'orion-x-r1'
  });
  assert.deepEqual(parseRoute('/projects/voide/'), {
    page: 'project-detail',
    slug: 'voide'
  });
  assert.deepEqual(parseRoute('/about'), { page: 'about' });
  assert.deepEqual(parseRoute('/contact'), { page: 'contact' });
});

test('all 5 flagship projects exist with honest maturity classifications and zero HOPE data', () => {
  assert.equal(PROJECTS.length, 5);
  const slugs = PROJECTS.map((p) => p.slug);
  assert.deepEqual(slugs, [
    'autonomous-ai-data-scientist',
    'rag-evaluation-platform',
    'voide',
    'orion-x-r1',
    'jarvis'
  ]);

  // Verify zero HOPE or H-MARK-01 references exist anywhere in data
  const allSerialized = JSON.stringify({
    PROJECTS,
    EXPLORATION_DOMAINS,
    CAPABILITY_GROUPS,
    EXPERIENCE_ENTRIES,
    ENGINEERING_NOTES
  }).toLowerCase();
  assert.equal(allSerialized.includes('h-mark-01'), false);
  assert.equal(allSerialized.includes('hope iot'), false);
  assert.equal(allSerialized.includes('hope int'), false);

  const orion = getProjectBySlug(PROJECTS, 'orion-x-r1');
  assert.ok(orion);
  assert.equal(orion.maturity, 'Design Study');
  assert.ok(orion.techStack.includes('AMD Kintex-7 XC7K160T'));
});

test('filterProjects filters by category group and search keyword', () => {
  const hardwareProjects = filterProjects(PROJECTS, 'hardware');
  assert.equal(hardwareProjects.length, 1);
  assert.deepEqual(
    hardwareProjects.map((p) => p.slug),
    ['orion-x-r1']
  );

  const kintexSearch = filterProjects(PROJECTS, 'all', 'XC7K160T');
  assert.equal(kintexSearch.length, 1);
  assert.equal(kintexSearch[0].slug, 'orion-x-r1');
});

test('getAdjacentProjects wraps cleanly around the 5 flagship case studies', () => {
  const firstAdj = getAdjacentProjects(PROJECTS, 'autonomous-ai-data-scientist');
  assert.equal(firstAdj.previous.slug, 'jarvis');
  assert.equal(firstAdj.next.slug, 'rag-evaluation-platform');
});

test('getVoideChillerTelemetry preserves verified V.O.I.D.E. dataset figures', () => {
  const c1 = getVoideChillerTelemetry('CHILLER-01');
  const c2 = getVoideChillerTelemetry('CHILLER-02');
  const c3 = getVoideChillerTelemetry('CHILLER-03');

  assert.equal(c1.totalDatasetRecords, 25003);
  assert.equal(c1.recordSliceCount + c2.recordSliceCount + c3.recordSliceCount, 25003);
  assert.equal(c1.channelCount, 11);
  assert.equal(c1.channels.length, 11);
  assert.equal(c1.datasetQualityScore, 90.4);
  assert.equal(c1.ridgeR2, 0.9896);
});

test('simulateJarvisRouting assigns deterministic, local LLM, and sanitized cloud tiers', () => {
  const t1 = simulateJarvisRouting('check git status and active port', true);
  assert.equal(t1.tier, 'Tier 1 — Deterministic Local');

  const t2 = simulateJarvisRouting('summarize this python log traceback', true);
  assert.equal(t2.tier, 'Tier 2 — Local LLM (Ollama / llama.cpp)');

  const t3Allowed = simulateJarvisRouting('compare distributed architecture trade-offs', true);
  assert.equal(t3Allowed.tier, 'Tier 3 — Sanitized Cloud Fallback');

  const t3Blocked = simulateJarvisRouting('compare distributed architecture trade-offs', false);
  assert.equal(t3Blocked.tier, 'Tier 2 — Local LLM (Ollama / llama.cpp)');
});

test('validateContactInquiry enforces required fields and builds mailto URI when valid', () => {
  const invalid = validateContactInquiry({
    name: '',
    email: 'not-an-email',
    subject: '',
    message: 'short'
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactInquiry({
    name: 'Arjun Menon',
    email: 'arjun@example.com',
    subject: 'Systems & AI Collaboration',
    message: 'Would love to discuss your ORION-X R1 and V.O.I.D.E. engineering case studies.'
  });
  assert.equal(valid.valid, true);
  assert.ok(valid.mailtoHref?.startsWith('mailto:harinandhan972@gmail.com?subject='));

  assert.equal(GETFORM_ENDPOINT, 'https://getform.io/f/161d40d2-275f-4027-b38d-926c67413486');

  const validWithProjectType = validateContactInquiry({
    name: 'Sarah Connor',
    email: 'sarah@skynet-defense.org',
    project_type: 'AI Application & LLM Systems',
    timeline: '1 Month',
    budget: '$3,000 - $6,000',
    message: 'Need autonomous telemetry analysis and defensive security audit.'
  });
  assert.equal(validWithProjectType.valid, true);
  assert.ok(validWithProjectType.mailtoHref?.includes('AI%20Application%20%26%20LLM%20Systems'));
});
