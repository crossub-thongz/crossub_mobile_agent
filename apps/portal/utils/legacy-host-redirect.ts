import { LEGACY_HOST_REDIRECTS } from '@/constants/domains';

/**
 * Where a request that arrived on an old address should be sent, or null when the host is
 * current. Path and query are kept so an old link in an email opens the same screen.
 */
export function legacyHostRedirectUrl(
  host: string | null | undefined,
  pathAndSearch: string,
): string | null {
  const name = host?.trim().toLowerCase().replace(/:\d+$/, '');
  if (!name) return null;
  if (!Object.prototype.hasOwnProperty.call(LEGACY_HOST_REDIRECTS, name)) return null;
  const path = pathAndSearch.startsWith('/') ? pathAndSearch : `/${pathAndSearch}`;
  return `https://${LEGACY_HOST_REDIRECTS[name]}${path}`;
}
