import { type NextRequest, NextResponse } from 'next/server';

import { COOKIE_ACCESS } from '@/constants/auth';
import { ROUTES, isPublicRoute } from '@/constants/routes';
import { legacyHostRedirectUrl } from '@/utils/legacy-host-redirect';

/** Permanent, method kept: tells search engines the old address has moved. */
const PERMANENT_REDIRECT = 308;

export function proxy(req: NextRequest) {
  // Old address → new address, before the sign-in check so the visitor signs in once, on the
  // new host. `/api` is outside the matcher, so a tab left open on the old address keeps working.
  const moved = legacyHostRedirectUrl(
    req.headers.get('x-forwarded-host') ?? req.headers.get('host'),
    `${req.nextUrl.pathname}${req.nextUrl.search}`,
  );
  if (moved) return NextResponse.redirect(moved, PERMANENT_REDIRECT);

  const hasAccess = req.cookies.has(COOKIE_ACCESS);
  const path = req.nextUrl.pathname;
  const publicRoute = isPublicRoute(path);

  if (!hasAccess && !publicRoute) {
    const url = req.nextUrl.clone();
    url.pathname = ROUTES.LOGIN;
    return NextResponse.redirect(url);
  }

  if (
    hasAccess &&
    (path === ROUTES.LOGIN || path === ROUTES.FORGOT_PASSWORD) &&
    req.nextUrl.searchParams.get('session') !== 'expired'
  ) {
    const url = req.nextUrl.clone();
    url.pathname = ROUTES.DASHBOARD;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|icon|apple-icon|.*\\..*).*)',
  ],
};
