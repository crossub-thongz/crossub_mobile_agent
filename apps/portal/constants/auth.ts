export const COOKIE_ACCESS = 'csb_at';
export const COOKIE_REFRESH = 'csb_rt';

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

/** Authenticator apps issue a 6-digit TOTP. Recovery codes are entered separately. */
export const MFA_AUTHENTICATOR_CODE_LENGTH = 6;

/** Non-accounting agents skip a new authenticator check until this many days have passed. */
export const MFA_REMEMBER_DAYS = 30;

export const AGENT_GREEN = '#00bd85';
