import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { App as AntdApp, ConfigProvider } from 'antd';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FloatingNav, PageLoader } from './components';
import { LandingPage } from './pages';
import { getAntdTheme } from './styles/antdTheme';
import {
  destroyButterScroll,
  initButterScroll,
  pauseButterScroll,
  resetScrollToTop,
  resumeButterScroll,
  scrollToTarget,
} from './animations/smoothScroll';
import {
  getPathSnapshot,
  getServerPathSnapshot,
  navigate,
  parseRoute,
  subscribeToRoute,
} from './utils/router';

gsap.registerPlugin(ScrollTrigger);
if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  ScrollTrigger.clearScrollMemory?.('manual');
}

const CareerPage = lazy(() => import('./pages/CareerPage'));
const EnquiryPage = lazy(() => import('./pages/EnquiryPage'));
const AdminPanelPage = lazy(() => import('./pages/AdminPanelPage'));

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

function SuspenseLoader({ onActiveChange }) {
  useEffect(() => {
    onActiveChange(true);
    return () => {
      onActiveChange(false);
    };
  }, [onActiveChange]);

  return <PageLoader persist />;
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const pathname = useSyncExternalStore(
    subscribeToRoute,
    getPathSnapshot,
    getServerPathSnapshot
  );
  const route = parseRoute(pathname);
  const pendingSectionRef = useRef('');
  const loaderDoneRef = useRef(false);
  const suspenseActiveRef = useRef(false);
  const loaderFrameRef = useRef(0);
  const prevPageRef = useRef(route.page);
  const [routeLoaderKey, setRouteLoaderKey] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('schiray-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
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

  useLayoutEffect(() => {
    if (prevPageRef.current === route.page) return;
    prevPageRef.current = route.page;
    loaderDoneRef.current = false;
    pauseButterScroll();
    if (!pendingSectionRef.current) {
      resetScrollToTop();
    }
    setRouteLoaderKey((key) => key + 1);
  }, [route.page]);

  const finishLoaderTransition = useCallback(() => {
    if (!loaderDoneRef.current || suspenseActiveRef.current) {
      return;
    }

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

  const handleLoaderComplete = useCallback(() => {
    loaderDoneRef.current = true;
    finishLoaderTransition();
  }, [finishLoaderTransition]);

  const handleSuspenseActiveChange = useCallback(
    (isActive) => {
      suspenseActiveRef.current = isActive;
      if (isActive) {
        pauseButterScroll();
        return;
      }
      finishLoaderTransition();
    },
    [finishLoaderTransition]
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleNavigate = useCallback(
    (target, options = {}) => {
      if (!target) return;

      if (target.startsWith('/')) {
        pendingSectionRef.current = options.sectionId || '';
        navigate(target, options);
        if (!options.sectionId) {
          scrollToTarget(0, { immediate: true });
        }
        return;
      }

      if (route.page !== 'landing') {
        pendingSectionRef.current = target;
        navigate('/', { sectionId: target });
        return;
      }

      scrollToTarget(target);
    },
    [route.page]
  );

  const antdThemeConfig = useMemo(() => getAntdTheme(theme), [theme]);

  return (
    <ConfigProvider theme={antdThemeConfig}>
      <AntdApp>
        <div className="app-shell">
        <PageLoader key={routeLoaderKey} onComplete={handleLoaderComplete} />

        {route.page !== 'adminpanel' && (
          <FloatingNav
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onNavigate={handleNavigate}
            currentPage={route.page}
          />
        )}

        <main>
          {route.page === 'career' && (
            <Suspense fallback={<SuspenseLoader onActiveChange={handleSuspenseActiveChange} />}>
              <CareerPage roleSlug={route.roleSlug} onNavigate={handleNavigate} theme={theme} />
            </Suspense>
          )}

          {route.page === 'enquiry' && (
            <Suspense fallback={<SuspenseLoader onActiveChange={handleSuspenseActiveChange} />}>
              <EnquiryPage onNavigate={handleNavigate} />
            </Suspense>
          )}

          {route.page === 'adminpanel' && (
            <Suspense fallback={<SuspenseLoader onActiveChange={handleSuspenseActiveChange} />}>
              <AdminPanelPage
                onNavigate={handleNavigate}
                theme={theme}
                onToggleTheme={handleToggleTheme}
              />
            </Suspense>
          )}

          {route.page === 'landing' && <LandingPage onNavigate={handleNavigate} />}
        </main>
        </div>
      </AntdApp>
    </ConfigProvider>
  );
}

export default App;
