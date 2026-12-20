export const NAVIGATE_EVENT = 'schiray:navigate';

/**
 * Normalizes legacy hash routes (`#/`, `#/career`, `#/enquiry`) to clean History API paths.
 * Also strips non-route fragment hashes on initial load.
 */
export function normalizeLegacyHashRoute() {
  if (typeof window === 'undefined') return false;
  const { hash, pathname, search } = window.location;
  if (!hash) return false;

  if (hash.startsWith('#/')) {
    const rawTarget = hash.slice(1) || '/';
    const parsed = parseRoute(rawTarget);
    let cleanTarget = '/';
    if (parsed.page === 'career') {
      cleanTarget = parsed.roleSlug
        ? `/career/${encodeURIComponent(parsed.roleSlug)}`
        : '/career';
    } else if (parsed.page === 'enquiry') {
      cleanTarget = '/enquiry';
    } else if (parsed.page === 'adminpanel') {
      cleanTarget = '/adminpanel';
    }
    try {
      window.history.replaceState(null, '', `${cleanTarget}${search}`);
      return true;
    } catch {
      return false;
    }
  }

  try {
    window.history.replaceState(null, '', `${pathname}${search}`);
  } catch {
    // Ignore history access errors
  }
  return false;
}

// Normalize legacy `#/` URLs immediately on module load so the first render sees the clean path.
normalizeLegacyHashRoute();

export function parseRoute(pathname = '/') {
  const cleanPath = (pathname || '/').split(/[?#]/)[0] || '/';
  const normalized = cleanPath.length > 1 ? cleanPath.replace(/\/+$/, '') : cleanPath;

  if (normalized === '/career') {
    return { page: 'career', roleSlug: '' };
  }

  if (normalized.startsWith('/career/')) {
    const rawSlug = normalized.slice('/career/'.length);
    let roleSlug = rawSlug;
    try {
      roleSlug = decodeURIComponent(rawSlug);
    } catch {
      // Keep rawSlug if URI decoding fails
    }
    return { page: 'career', roleSlug };
  }

  if (normalized === '/enquiry') {
    return { page: 'enquiry', roleSlug: '' };
  }

  if (normalized === '/adminpanel') {
    return { page: 'adminpanel', roleSlug: '' };
  }

  return { page: 'landing', roleSlug: '' };
}

export function notifyRouteChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT));
}

export function subscribeToRoute(callback) {
  if (typeof window === 'undefined') return () => {};

  const handleHashChange = () => {
    if (normalizeLegacyHashRoute()) {
      callback();
    }
  };

  window.addEventListener('popstate', callback);
  window.addEventListener(NAVIGATE_EVENT, callback);
  window.addEventListener('hashchange', handleHashChange);

  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(NAVIGATE_EVENT, callback);
    window.removeEventListener('hashchange', handleHashChange);
  };
}

export function getPathSnapshot() {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

export function getServerPathSnapshot() {
  return '/';
}

/**
 * Navigates to a clean path using the History API and notifies subscribers.
 */
export function navigate(to, { replace = false, sectionId = '' } = {}) {
  if (typeof window === 'undefined' || !to) return;

  const targetPath = to.startsWith('/') ? to : `/${to}`;
  const currentPath = `${window.location.pathname}${window.location.search}`;
  const state = sectionId ? { sectionId } : null;

  if (currentPath !== targetPath || replace) {
    const method = replace ? 'replaceState' : 'pushState';
    try {
      window.history[method](state, '', targetPath);
    } catch {
      window.location.assign(targetPath);
      return;
    }
    notifyRouteChange();
  }
}

/**
 * Returns true only for unmodified primary-button clicks so Ctrl/Cmd+click opens in a new tab.
 */
export function isPlainLeftClick(event) {
  if (!event) return true;
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
