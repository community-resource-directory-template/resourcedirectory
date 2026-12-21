/**
 * Mapping between bottom-nav tabs and browser URL paths.
 *
 * The same `app/page.tsx` is served for `/`, `/about`, and `/portal` via
 * `next.config.ts` rewrites. The page reads the path on mount to pick the
 * initial tab and uses `window.history.replaceState` to keep the URL in sync
 * as the user switches tabs (no full page reload).
 */

export type NavTabRoute = 'directory' | 'about' | 'portal';

const TAB_TO_PATH: Record<NavTabRoute, string> = {
  directory: '/',
  about: '/about',
  portal: '/portal',
};

export function tabToPath(tab: NavTabRoute): string {
  return TAB_TO_PATH[tab] ?? '/';
}

/** Opens the About-tab report or suggest form. */
export const COMMUNITY_FORM_PARAM = 'form';

export function communityFormPath(form: 'report' | 'suggest'): string {
  return `/about?${COMMUNITY_FORM_PARAM}=${form}`;
}

export function communityFormFromSearch(search: string): 'report' | 'suggest' | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const form = params.get(COMMUNITY_FORM_PARAM);
  if (form === 'report' || form === 'suggest') return form;
  return null;
}

/** Returns the tab that matches the given pathname, or null if unrecognized. */
export function pathToTab(pathname: string): NavTabRoute | null {
  const p = pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname;
  if (p === '' || p === '/') return 'directory';
  if (p === '/about' || p.startsWith('/about/')) return 'about';
  if (p === '/portal' || p.startsWith('/portal/')) return 'portal';
  return null;
}
