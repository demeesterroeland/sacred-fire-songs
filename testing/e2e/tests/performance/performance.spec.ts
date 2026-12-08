/**
 * Performance Tests
 * 
 * This test suite includes performance measurements for the Sacred Fire Songs application.
 * 
 * Usage examples:
 * 
 * # Test with the default random dataset (80 songs)
 * npx playwright test --grep @performance
 * 
 * # Test with 500 songs
 * E2E_RANDOM_SONGS_COUNT=500 npx playwright test --grep @performance
 * 
 * # Test with 1000 songs (stress test)
 * E2E_RANDOM_SONGS_COUNT=1000 npx playwright test --grep @performance
 */

import { test, expect, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { performanceUtils } from '../../fixtures/performance';
import { PerformanceResult } from '../../fixtures/performance';
import { withDb } from '../../fixtures/database';
import { listedSong, listedSongIds, publicSongIdsContaining, publicSongIdsWithTag } from '../../fixtures/songList';

// Helper function to clear browser cache
const clearBrowserCache = async (page: Page) => {
  // Storage is only accessible on the app origin, not on about:blank.
  if (!page.url().startsWith('http')) {
    await page.goto('/favicon.svg');
  }
  try {
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      document.cookie.split(";").forEach(c => document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"));
    });
  } catch (error) {
    // If we can't clear cache due to security restrictions, just proceed
    console.warn('Could not clear browser cache - proceeding anyway:', error);
  }
};

// Get git commit hash
const getGitCommit = (): string => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- CommonJS-only usage in a dev/test script
    const commit = require('child_process').execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
    return commit;
  } catch (error) {
    return 'unknown';
  }
};

// Create results directory
const resultsDir = 'testing/e2e/performance-results';
if (!fs.existsSync(resultsDir)) {
  fs.mkdirSync(resultsDir, { recursive: true });
}

test.describe.configure({ mode: 'parallel' });

/** A budget means nothing on an almost empty database. */
const expectSeededSongs = async (atLeast: number) => {
  const { rows } = await withDb((db) => db.query<{ n: number }>('SELECT count(*)::int AS n FROM public.compositions'));
  expect(rows[0].n, 'songs in the database').toBeGreaterThanOrEqual(atLeast);
};

// Test page load time for /songs page (desktop)
test('@performance Desktop: Time to Load /songs page', { tag: '@scenario:song-page-load-budgets' }, async ({ page }) => {
  await expectSeededSongs(80);
  const startTime = Date.now();
  const gitCommit = getGitCommit();
  
  // Run multiple iterations to get average/median
  const iterations = 3;
  const results: PerformanceResult[] = [];
  
  for (let i = 1; i <= iterations; i++) {
    // Just navigate to page (no explicit cache clearing due to security restrictions)
    await page.goto('/songs', { waitUntil: 'networkidle' });
    
    // Measure performance
    const metrics = await performanceUtils.measurePageLoadTime(page, '/songs');
    await expect(page.getByTestId('song-row').first()).toBeVisible(); // the list, not an error or a skeleton
    
    const result: PerformanceResult = {
      page: '/songs',
      viewport: 'desktop',
      timestamp: new Date().toISOString(),
      metrics,
      gitCommit,
      iteration: i
    };
    
    results.push(result);
    
    // Add assertion to check that metrics are within reasonable thresholds
    expect(metrics.domContentLoaded).toBeLessThan(2000); // 2 seconds
    expect(metrics.load).toBeLessThan(3000); // 3 seconds
    expect(metrics.firstContentfulPaint).toBeLessThan(1000); // 1 second
  }
  
  // Save results to JSON file
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${timestamp}-results.json`;
  const fullPath = path.join(resultsDir, filename);
  
  fs.writeFileSync(fullPath, JSON.stringify(results, null, 2));
  
  // Log performance report
  console.log(`Performance results saved to ${fullPath}`);
  
  // Log summary
  const avgDomContentLoaded = results.reduce((sum, r) => sum + r.metrics.domContentLoaded, 0) / results.length;
  const avgLoad = results.reduce((sum, r) => sum + r.metrics.load, 0) / results.length;
  const avgFcp = results.reduce((sum, r) => sum + r.metrics.firstContentfulPaint, 0) / results.length;
  
  console.log(`Average Performance Metrics:`);
  console.log(`- DOM Content Loaded: ${avgDomContentLoaded.toFixed(2)}ms`);
  console.log(`- Load: ${avgLoad.toFixed(2)}ms`);
  console.log(`- FCP: ${avgFcp.toFixed(2)}ms`);
});

// Test page load time for /songs/[id] page (desktop)
test('@performance Desktop: Time to Load /songs/[id] page', { tag: '@scenario:song-page-load-budgets' }, async ({ page }) => {
  await expectSeededSongs(80);
  const startTime = Date.now();
  const gitCommit = getGitCommit();
  
  // Get a song id from the main songs page first
  await page.goto('/songs');
  const firstSongLink = page.getByTestId('song-row').locator('> a').first();
  const songId = await firstSongLink.getAttribute('href');
  
  if (!songId) {
    throw new Error('Could not find a song link on the songs page');
  }
  
  // Run multiple iterations
  const iterations = 3;
  const results: PerformanceResult[] = [];
  
  for (let i = 1; i <= iterations; i++) {
    // Just navigate to page (no explicit cache clearing due to security restrictions)
    await page.goto(songId, { waitUntil: 'networkidle' });
    
    // Measure performance
    const metrics = await performanceUtils.measurePageLoadTime(page, songId);
    await expect(page.getByTestId('lyric-line').first()).toBeVisible(); // the song, not an error or a skeleton
    
    const result: PerformanceResult = {
      page: `/songs/[id]`,
      viewport: 'desktop',
      timestamp: new Date().toISOString(),
      metrics,
      gitCommit,
      iteration: i
    };
    
    results.push(result);
    
    // Add assertions
    expect(metrics.domContentLoaded).toBeLessThan(2000); // 2 seconds
    expect(metrics.load).toBeLessThan(3000); // 3 seconds
    expect(metrics.firstContentfulPaint).toBeLessThan(1000); // 1 second
  }
  
  // Save results to JSON file
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${timestamp}-results.json`;
  const fullPath = path.join(resultsDir, filename);
  
  fs.writeFileSync(fullPath, JSON.stringify(results, null, 2));
  
  // Log performance report
  console.log(`Performance results saved to ${fullPath}`);
  
  // Log summary
  const avgDomContentLoaded = results.reduce((sum, r) => sum + r.metrics.domContentLoaded, 0) / results.length;
  const avgLoad = results.reduce((sum, r) => sum + r.metrics.load, 0) / results.length;
  const avgFcp = results.reduce((sum, r) => sum + r.metrics.firstContentfulPaint, 0) / results.length;
  
  console.log(`Average Performance Metrics:`);
  console.log(`- DOM Content Loaded: ${avgDomContentLoaded.toFixed(2)}ms`);
  console.log(`- Load: ${avgLoad.toFixed(2)}ms`);
  console.log(`- FCP: ${avgFcp.toFixed(2)}ms`);
});

/**
 * #838: the interaction itself, from the input to the result on screen, not the page load before it. The budget is
 * the strictest one this file has for something appearing on screen (first contentful paint of a page).
 */
const INTERACTION_BUDGET_MS = 1000;

/** Milliseconds from the next `event` in the page until the song list is shorter than it is now and `shows` is true. */
async function timeToNarrowedList(page: Page, event: 'input' | 'click', act: () => Promise<void>, shows?: string) {
  const before = await page.evaluate((type) => {
    const w = window as unknown as { __actedAt: number };
    w.__actedAt = 0;
    document.addEventListener(type, () => (w.__actedAt ||= performance.now()), { capture: true, once: true });
    return document.querySelectorAll('[data-testid="song-list"] [data-testid="song-row"]').length;
  }, event);
  await act();
  const elapsed = await page.waitForFunction(
    ({ count, title }) => {
      const rows = [...document.querySelectorAll('[data-testid="song-list"] [data-testid="song-row"]')];
      const shown = !title || rows.some((row) => row.querySelector('h3')?.textContent?.trim() === title);
      const w = window as unknown as { __actedAt: number };
      return w.__actedAt && rows.length < count && shown ? performance.now() - w.__actedAt : false;
    },
    { count: before, title: shows },
    { polling: 'raf' }
  );
  return (await elapsed.jsonValue()) as number;
}

/** The list holds exactly these songs; other specs add songs meanwhile, so ask the database again on a miss. */
async function expectListed(page: Page, ids: () => Promise<Set<string>>) {
  await expect(async () => {
    const expected = [...(await ids())].sort();
    expect((await listedSongIds(page)).sort()).toEqual(expected);
  }).toPass({ timeout: 10_000 });
}

test('@performance Search interaction performance', { tag: '@scenario:song-search-test-returns-within-budget' }, async ({ page }) => {
  await page.goto('/songs', { waitUntil: 'networkidle' });
  // The seeded anchor "Test Song" guarantees a hit.
  await expect(listedSong(page, 'Test Song')).toBeVisible();

  const search = page.locator('#app-navbar input[aria-label="Search songs"]');
  await search.click();
  const elapsed = await timeToNarrowedList(page, 'input', () => search.fill('test'), 'Test Song');

  console.log(`Search results shown after ${Math.round(elapsed)}ms`);
  expect(elapsed).toBeLessThan(INTERACTION_BUDGET_MS);
  await expectListed(page, () => publicSongIdsContaining('test'));
});

test('@performance Filter interaction performance', { tag: '@scenario:song-filter-modal-offers-least-category' }, async ({ page }) => {
  await page.goto('/songs', { waitUntil: 'networkidle' });
  await expect(listedSong(page, 'Test Song')).toBeVisible();
  const { rows } = await withDb((db) => db.query<{ name: string }>("SELECT name FROM public.categories WHERE slug = 'fire'"));

  await page.locator('button[aria-label="Search options"]').click();
  await page.getByPlaceholder('Search tags or browse categories below...').click();
  // The chip in the tag browser carries the number of songs; the chosen one above the field does not.
  const chip = page.getByRole('button', { name: new RegExp(`^${rows[0].name} \\(\\d+\\)$`) });
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  // A tap outside closes the tag browser, which covers the buttons below it.
  await page.getByRole('heading', { name: 'Search options' }).click();
  await expect(chip).toBeHidden();

  const elapsed = await timeToNarrowedList(page, 'click', () => page.getByRole('button', { name: 'Show results' }).click());

  console.log(`Filtered list shown after ${Math.round(elapsed)}ms`);
  expect(elapsed).toBeLessThan(INTERACTION_BUDGET_MS);
  await expectListed(page, () => publicSongIdsWithTag('fire'));
});

// Test mobile performance for /songs page
test('@performance Mobile: Time to Load /songs page', { tag: '@scenario:song-page-load-budgets' }, async ({ page }) => {
  await expectSeededSongs(80);
  const startTime = Date.now();
  const gitCommit = getGitCommit();
  
  // Run multiple iterations
  const iterations = 3;
  const results: PerformanceResult[] = [];
  
  for (let i = 1; i <= iterations; i++) {
    // Clear browser cache before each test iteration (using workaround)
    await clearBrowserCache(page);
    await page.goto('/songs', { waitUntil: 'networkidle' });
    
    // Measure performance
    const metrics = await performanceUtils.measurePageLoadTime(page, '/songs');
    await expect(page.getByTestId('song-row').first()).toBeVisible(); // the list, not an error or a skeleton
    
    const result: PerformanceResult = {
      page: '/songs',
      viewport: 'mobile',
      timestamp: new Date().toISOString(),
      metrics,
      gitCommit,
      iteration: i
    };
    
    results.push(result);
    
    // Add assertion to check that metrics are within reasonable thresholds
    expect(metrics.domContentLoaded).toBeLessThan(2000); // 2 seconds
    expect(metrics.load).toBeLessThan(3000); // 3 seconds
    expect(metrics.firstContentfulPaint).toBeLessThan(1000); // 1 second
  }
  
  // Save results to JSON file
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${timestamp}-results.json`;
  const fullPath = path.join(resultsDir, filename);
  
  fs.writeFileSync(fullPath, JSON.stringify(results, null, 2));
  
  // Log performance report
  console.log(`Performance results saved to ${fullPath}`);
  
  // Log summary
  const avgDomContentLoaded = results.reduce((sum, r) => sum + r.metrics.domContentLoaded, 0) / results.length;
  const avgLoad = results.reduce((sum, r) => sum + r.metrics.load, 0) / results.length;
  const avgFcp = results.reduce((sum, r) => sum + r.metrics.firstContentfulPaint, 0) / results.length;
  
  console.log(`Average Performance Metrics:`);
  console.log(`- DOM Content Loaded: ${avgDomContentLoaded.toFixed(2)}ms`);
  console.log(`- Load: ${avgLoad.toFixed(2)}ms`);
  console.log(`- FCP: ${avgFcp.toFixed(2)}ms`);
});

// Test mobile performance for /songs/[id] page
test('@performance Mobile: Time to Load /songs/[id] page', { tag: '@scenario:song-page-load-budgets' }, async ({ page }) => {
  await expectSeededSongs(80);
  const startTime = Date.now();
  const gitCommit = getGitCommit();
  
  // Get a song id from the main songs page first
  await page.goto('/songs');
  const firstSongLink = page.getByTestId('song-row').locator('> a').first();
  const songId = await firstSongLink.getAttribute('href');
  
  if (!songId) {
    throw new Error('Could not find a song link on the songs page');
  }
  
  // Run multiple iterations
  const iterations = 3;
  const results: PerformanceResult[] = [];
  
  for (let i = 1; i <= iterations; i++) {
    // Clear browser cache before each test iteration (using workaround)
    await clearBrowserCache(page);
    await page.goto(songId, { waitUntil: 'networkidle' });
    
    // Measure performance
    const metrics = await performanceUtils.measurePageLoadTime(page, songId);
    await expect(page.getByTestId('lyric-line').first()).toBeVisible(); // the song, not an error or a skeleton
    
    const result: PerformanceResult = {
      page: `/songs/[id]`,
      viewport: 'mobile',
      timestamp: new Date().toISOString(),
      metrics,
      gitCommit,
      iteration: i
    };
    
    results.push(result);
    
    // Add assertions
    expect(metrics.domContentLoaded).toBeLessThan(2000); // 2 seconds
    expect(metrics.load).toBeLessThan(3000); // 3 seconds
    expect(metrics.firstContentfulPaint).toBeLessThan(1000); // 1 second
  }
  
  // Save results to JSON file
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${timestamp}-results.json`;
  const fullPath = path.join(resultsDir, filename);
  
  fs.writeFileSync(fullPath, JSON.stringify(results, null, 2));
  
  // Log performance report
  console.log(`Performance results saved to ${fullPath}`);
  
  // Log summary
  const avgDomContentLoaded = results.reduce((sum, r) => sum + r.metrics.domContentLoaded, 0) / results.length;
  const avgLoad = results.reduce((sum, r) => sum + r.metrics.load, 0) / results.length;
  const avgFcp = results.reduce((sum, r) => sum + r.metrics.firstContentfulPaint, 0) / results.length;
  
  console.log(`Average Performance Metrics:`);
  console.log(`- DOM Content Loaded: ${avgDomContentLoaded.toFixed(2)}ms`);
  console.log(`- Load: ${avgLoad.toFixed(2)}ms`);
  console.log(`- FCP: ${avgFcp.toFixed(2)}ms`);
});

// Performance test with the default randomly seeded dataset (80 songs unless E2E_RANDOM_SONGS_COUNT is set)
test.describe('Performance Tests with Larger Datasets', () => {
  test('@performance Default Dataset: random seed', async ({ page }) => {
    const startTime = Date.now();
    const gitCommit = getGitCommit();
    
    // Since we can't reliably connect to the database from E2E tests, use the seeder's configured count
    const songCount = parseInt(process.env.E2E_RANDOM_SONGS_COUNT || '80', 10);
    
    // Run multiple iterations to get average/median
    const iterations = 3;
    const results: PerformanceResult[] = [];
    
    for (let i = 1; i <= iterations; i++) {
      // Clear browser cache before each test iteration (using workaround)
      await clearBrowserCache(page);
      await page.goto('/songs', { waitUntil: 'networkidle' });
      
      // Measure performance
      const metrics = await performanceUtils.measurePageLoadTime(page, '/songs');
    await expect(page.getByTestId('song-row').first()).toBeVisible(); // the list, not an error or a skeleton
      
      const result: PerformanceResult = {
        page: '/songs',
        viewport: 'desktop',
        timestamp: new Date().toISOString(),
        metrics,
        gitCommit,
        iteration: i,
        songCount: songCount,
        seedMode: 'random',
        testMode: 'baseline'
      };
      
      results.push(result);
      
      // Add assertion to check that metrics are within reasonable thresholds
      expect(metrics.domContentLoaded).toBeLessThan(3000); // 3 seconds for larger dataset
      expect(metrics.load).toBeLessThan(5000); // 5 seconds for larger dataset
      expect(metrics.firstContentfulPaint).toBeLessThan(2000); // 2 seconds for larger dataset
    }
    
    // Save results to JSON file with song count and metadata
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${timestamp}-demo-dataset-results.json`;
    const fullPath = path.join(resultsDir, filename);
    
    fs.writeFileSync(fullPath, JSON.stringify(results, null, 2));
    
    // Log performance report
    console.log(`Performance results saved to ${fullPath}`);
    
    // Log summary
    const avgDomContentLoaded = results.reduce((sum, r) => sum + r.metrics.domContentLoaded, 0) / results.length;
    const avgLoad = results.reduce((sum, r) => sum + r.metrics.load, 0) / results.length;
    const avgFcp = results.reduce((sum, r) => sum + r.metrics.firstContentfulPaint, 0) / results.length;
    
    console.log(`Performance with ${songCount} songs (${results[0].seedMode} dataset):`);
    console.log(`- DOM Content Loaded: ${avgDomContentLoaded.toFixed(2)}ms`);
    console.log(`- Load: ${avgLoad.toFixed(2)}ms`);
    console.log(`- FCP: ${avgFcp.toFixed(2)}ms`);
  });

  // Performance test with custom dataset size
  test('@performance Custom Dataset: Random songs count', async ({ page }) => {
    const startTime = Date.now();
    const gitCommit = getGitCommit();
    
    // Get the song count from environment variable or default to 80 (the random seeder's default)
    const customSongCount = parseInt(process.env.E2E_RANDOM_SONGS_COUNT || '80', 10);
    const seedMode = 'random'; // the test database is always seeded by scripts/db/random-seeder.mjs
    const testMode = customSongCount > 500 ? 'stress' : 'baseline';
    
    // Since we can't reliably connect to the database from E2E tests, we'll use the environment variable
    const songCount = customSongCount;
    
    // Run multiple iterations to get average/median
    const iterations = 3;
    const results: PerformanceResult[] = [];
    
    for (let i = 1; i <= iterations; i++) {
      // Clear browser cache before each test iteration (using workaround)
      await clearBrowserCache(page);
      await page.goto('/songs', { waitUntil: 'networkidle' });
      
      // Measure performance
      const metrics = await performanceUtils.measurePageLoadTime(page, '/songs');
    await expect(page.getByTestId('song-row').first()).toBeVisible(); // the list, not an error or a skeleton
      
      const result: PerformanceResult = {
        page: '/songs',
        viewport: 'desktop',
        timestamp: new Date().toISOString(),
        metrics,
        gitCommit,
        iteration: i,
        songCount: songCount,
        seedMode: seedMode,
        testMode: testMode
      };
      
      results.push(result);
      
      // Add assertions based on dataset size
      if (testMode === 'stress') {
        expect(metrics.domContentLoaded).toBeLessThan(5000); // 5 seconds for stress test
        expect(metrics.load).toBeLessThan(8000); // 8 seconds for stress test
        expect(metrics.firstContentfulPaint).toBeLessThan(3000); // 3 seconds for stress test
      } else {
        expect(metrics.domContentLoaded).toBeLessThan(3000); // 3 seconds for baseline
        expect(metrics.load).toBeLessThan(5000); // 5 seconds for baseline
        expect(metrics.firstContentfulPaint).toBeLessThan(2000); // 2 seconds for baseline
      }
    }
    
    // Save results to JSON file with song count and metadata
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${timestamp}-custom-dataset-results.json`;
    const fullPath = path.join(resultsDir, filename);
    
    fs.writeFileSync(fullPath, JSON.stringify(results, null, 2));
    
    // Log performance report
    console.log(`Performance results saved to ${fullPath}`);
    
    // Log summary
    const avgDomContentLoaded = results.reduce((sum, r) => sum + r.metrics.domContentLoaded, 0) / results.length;
    const avgLoad = results.reduce((sum, r) => sum + r.metrics.load, 0) / results.length;
    const avgFcp = results.reduce((sum, r) => sum + r.metrics.firstContentfulPaint, 0) / results.length;
    
    console.log(`Performance with ${songCount} songs (${results[0].seedMode} dataset, ${results[0].testMode} test):`);
    console.log(`- DOM Content Loaded: ${avgDomContentLoaded.toFixed(2)}ms`);
    console.log(`- Load: ${avgLoad.toFixed(2)}ms`);
    console.log(`- FCP: ${avgFcp.toFixed(2)}ms`);
  });
});