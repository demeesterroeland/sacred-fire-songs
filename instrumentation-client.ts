/** Runs in the browser before the app starts; Next.js calls the export at the start of every router navigation. */
import { browserWindow, watchNavigation } from '@/lib/offline/silentServer';

export function onRouterTransitionStart(url: string, navigationType: 'push' | 'replace' | 'traverse') {
  watchNavigation(url, navigationType, browserWindow);
}
