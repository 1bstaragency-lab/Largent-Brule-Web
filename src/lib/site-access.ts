// Team bypass for the closed site. Entering the homepage password stores
// a flag in localStorage (read by the client gates) and mirrors it into a
// cookie so server routes such as /api/cart/checkout-url can honour it too.
export const ACCESS_KEY = "lb_access";

const ONE_YEAR = 60 * 60 * 24 * 365;

function setCookie() {
  document.cookie = `${ACCESS_KEY}=true; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

export function grantAccess() {
  localStorage.setItem(ACCESS_KEY, "true");
  setCookie();
}

export function hasAccess(): boolean {
  if (typeof window === "undefined") return false;
  const granted = localStorage.getItem(ACCESS_KEY) === "true";
  // Backfill the cookie for anyone who unlocked before it existed.
  if (granted && !document.cookie.includes(`${ACCESS_KEY}=true`)) setCookie();
  return granted;
}
