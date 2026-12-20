import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FloatingNav, PageLoader } from './components';
import { LandingPage } from './pages';
import {
  destroyButterScroll,
  initButterScroll,
  pauseButterScroll,
  resetScrollToTop,
  resumeButterScroll,
  scrollToTarget,
} from './animations/smoothScroll';

gsap.registerPlugin(ScrollTrigger);
if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  ScrollTrigger.clearScrollMemory?.('manual');
}

const CareerPage = lazy(() => import('./pages/CareerPage'));
const EnquiryPage = lazy(() => import('./pages/EnquiryPage'));

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';

  const docTheme = document.documentElement.dataset.theme;
  if (docTheme === 'light' || docTheme === 'dark') {
    return docTheme;
  }

  try {
    const saved = window.localStorage.getItem('schiray-theme');
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }

  return 'dark';
}

function subscribeToHash(callback) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function getHashSnapshot() {
  return window.location.hash || '#/';
}

function getServerHashSnapshot() {
  return '#/';
}

function parseRoute(rawHash) {
  const hash = (rawHash || '').trim();
  if (hash.startsWith('#/career')) {
    const rest = hash.slice('#/career'.length).replace(/^\/+/, '');
    const roleSlug = rest ? decodeURIComponent(rest.split(/[?#]/)[0]) : '';
    return { page: 'career', roleSlug };
  }
  if (hash.startsWith('#/enquiry')) {
    return { page: 'enquiry', roleSlug: '' };
  }
  return { page: 'landing', roleSlug: '' };
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const rawHash = useSyncExternalStore(
    subscribeToHash,
    getHashSnapshot,
    getServerHashSnapshot
  );
  const route = parseRoute(rawHash);
  const pendingSectionRef = useRef('');
  const loaderDoneRef = useRef(false);
  const loaderFrameRef = useRef(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('schiray-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    if (window.location.hash && !window.location.hash.startsWith('#/')) {
      try {
        window.history.replaceState(
          null,
          '',
          window.location.pathname + window.location.search
        );
      } catch {
        // Ignore history access errors
      }
    }

    initButterScroll();
    if (!loaderDoneRef.current) {
      pauseButterScroll();
    }
    resetScrollToTop();

    const onPageShow = (event) => {
      if (event.persisted && !pendingSectionRef.current) {
        resetScrollToTop();
        ScrollTrigger.refresh();
      }
    };
    window.addEventListener('pageshow', onPageShow);

    const frameId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.removeEventListener('pageshow', onPageShow);
      window.cancelAnimationFrame(frameId);
      if (loaderFrameRef.current) {
        window.cancelAnimationFrame(loaderFrameRef.current);
        loaderFrameRef.current = 0;
      }
      destroyButterScroll();
    };
  }, []);

  useEffect(() => {
    if (route.page === 'landing' && pendingSectionRef.current) {
      if (!loaderDoneRef.current) {
        return undefined;
      }
      const target = pendingSectionRef.current;
      pendingSectionRef.current = '';
      const frameId = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        scrollToTarget(target);
      });
      return () => window.cancelAnimationFrame(frameId);
    }

    const frameId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [route.page, route.roleSlug]);

  const handleLoaderComplete = useCallback(() => {
    loaderDoneRef.current = true;
    if (loaderFrameRef.current) {
      window.cancelAnimationFrame(loaderFrameRef.current);
    }

    loaderFrameRef.current = window.requestAnimationFrame(() => {
      loaderFrameRef.current = 0;
      resumeButterScroll();
      ScrollTrigger.clearScrollMemory?.('manual');

      if (route.page === 'landing' && pendingSectionRef.current) {
        const target = pendingSectionRef.current;
        pendingSectionRef.current = '';
        ScrollTrigger.refresh();
        scrollToTarget(target);
        return;
      }

      resetScrollToTop();
      ScrollTrigger.refresh();
    });
  }, [route.page]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleNavigate = useCallback(
    (target) => {
      if (!target) return;

      if (target.startsWith('#/')) {
        pendingSectionRef.current = '';
        if (window.location.hash !== target) {
          window.location.hash = target;
        }
        scrollToTarget(0, { immediate: true });
        return;
      }

      if (route.page !== 'landing') {
        pendingSectionRef.current = target;
        window.location.hash = '#/';
        return;
      }

      scrollToTarget(target);
    },
    [route.page]
  );

  return (
    <div className="app-shell">
      <PageLoader onComplete={handleLoaderComplete} />

      <FloatingNav
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
        currentPage={route.page}
      />

      <main>
        {route.page === 'career' && (
          <Suspense fallback={<PageLoader variant="inline" label="Loading module" />}>
            <CareerPage roleSlug={route.roleSlug} onNavigate={handleNavigate} />
          </Suspense>
        )}

        {route.page === 'enquiry' && (
          <Suspense fallback={<PageLoader variant="inline" label="Loading module" />}>
            <EnquiryPage onNavigate={handleNavigate} />
          </Suspense>
        )}

        {route.page === 'landing' && <LandingPage onNavigate={handleNavigate} />}
      </main>
    </div>
  );
}

export default App;
