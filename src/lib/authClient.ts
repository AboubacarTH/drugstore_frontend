// Lightweight client-side auth helpers used by both api and AuthContext
let navigatorFn: ((to: string, options?: { replace?: boolean }) => void) | null = null;

export function setNavigator(fn: (to: string, options?: { replace?: boolean }) => void) {
  navigatorFn = fn;
}

export function clearClientAuth() {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  } catch (e) {
    // ignore
  }
}

export function redirectToLogin() {
  // Prefer React Router navigation when available to keep SPA behavior
  if (navigatorFn) {
    navigatorFn('/login', { replace: true });
    return;
  }
  // Fallback to full navigation
  window.location.href = '/login';
}

export default { clearClientAuth, redirectToLogin, setNavigator };
