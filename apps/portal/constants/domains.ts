/**
 * App addresses. The apps moved from `crossub.com.au` to `crossub.com` in Nov 2026 so search
 * engines see one domain. The old addresses keep answering (mail already sent links to them)
 * and are sent on to the new ones.
 */
export const AGENT_APP_HOST = 'agent.crossub.com';

/** Domains production answers on; staging stays on onrender.com. */
export const PRODUCTION_CUSTOM_DOMAINS = ['crossub.com', 'crossub.com.au'] as const;

/** Old host → the host that replaced it. */
export const LEGACY_HOST_REDIRECTS: Readonly<Record<string, string>> = {
  'agent.crossub.com.au': AGENT_APP_HOST,
};
