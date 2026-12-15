import { FirebaseApp } from 'firebase/app';
import {
  AppCheck,
  CustomProvider,
  initializeAppCheck,
  ReCaptchaV3Provider,
} from 'firebase/app-check';
import { FIREBASE_PROJECT_META } from './app';

export type AppCheckStatus =
  | 'initialized-dev'
  | 'debug-token-pending'
  | 'initialized-prod'
  | 'unconfigured-dev'
  | 'misconfigured';

export interface AppCheckInitResult {
  status: AppCheckStatus;
  appCheck: AppCheck | null;
  message?: string;
}

declare global {
  interface Window {
    FIREBASE_APPCHECK_DEBUG_TOKEN?: string | boolean;
  }
}

const appCheckResultCache = new WeakMap<FirebaseApp, AppCheckInitResult>();

function isAiStudioPreviewHost(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const host = window.location.hostname.toLowerCase();
  return (
    host.endsWith('.run.app') ||
    host === 'localhost' ||
    host === '127.0.0.1'
  );
}

export function initializeCampusSignalAppCheck(
  app: FirebaseApp
): AppCheckInitResult {
  const cached = appCheckResultCache.get(app);
  if (cached) {
    return cached;
  }

  const siteKey = (
    import.meta.env.VITE_RECAPTCHA_SITE_KEY ||
    FIREBASE_PROJECT_META.recaptchaSiteKey ||
    ''
  ).trim();

  if (import.meta.env.PROD) {
    if (
      isAiStudioPreviewHost() &&
      import.meta.env.VITE_ENABLE_APP_CHECK_ON_PREVIEW !== 'true'
    ) {
      const result: AppCheckInitResult = {
        status: 'unconfigured-dev',
        appCheck: null,
      };
      appCheckResultCache.set(app, result);
      return result;
    }

    if (!siteKey) {
      const errorMessage =
        'Production Firebase App Check configuration is missing: VITE_RECAPTCHA_SITE_KEY (reCAPTCHA v3 site key) is required.';
      console.error(`[Campus Signal] ${errorMessage}`);
      return {
        status: 'misconfigured',
        appCheck: null,
        message: errorMessage,
      };
    }

    try {
      const appCheck = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(siteKey),
        isTokenAutoRefreshEnabled: true,
      });

      const result: AppCheckInitResult = {
        status: 'initialized-prod',
        appCheck,
      };
      appCheckResultCache.set(app, result);
      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error(
        '[Campus Signal] Production App Check initialization failed:',
        errorMessage
      );
      return {
        status: 'misconfigured',
        appCheck: null,
        message: `Production App Check initialization failed: ${errorMessage}`,
      };
    }
  }

  // Development branch only: never executed in production builds.
  // Only initialize App Check in dev when explicitly enabled with a registered
  // debug token; otherwise unregistered debug tokens return 403 and can stall
  // Firestore and Auth token retrieval.
  const rawDebugToken = (import.meta.env.VITE_APP_CHECK_DEBUG_TOKEN || '').trim();
  const normalizedLower = rawDebugToken.toLowerCase();
  const isSentinelPlaceholder =
    normalizedLower === '' ||
    normalizedLower === 'true' ||
    normalizedLower === 'false' ||
    normalizedLower === 'null' ||
    normalizedLower === 'undefined';
  const debugToken = isSentinelPlaceholder ? '' : rawDebugToken;
  const devAppCheckEnabled =
    import.meta.env.VITE_ENABLE_DEV_APP_CHECK === 'true';

  if (!devAppCheckEnabled || !debugToken) {
    const result: AppCheckInitResult = {
      status: 'unconfigured-dev',
      appCheck: null,
    };
    appCheckResultCache.set(app, result);
    return result;
  }

  self.FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken;

  try {
    const provider = siteKey
      ? new ReCaptchaV3Provider(siteKey)
      : new CustomProvider({
          getToken: async () => {
            throw new Error(
              'Development App Check relies on FIREBASE_APPCHECK_DEBUG_TOKEN.'
            );
          },
        });

    const appCheck = initializeAppCheck(app, {
      provider,
      isTokenAutoRefreshEnabled: true,
    });

    const devResult: AppCheckInitResult = {
      status: 'initialized-dev',
      appCheck,
    };
    appCheckResultCache.set(app, devResult);
    return devResult;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    console.error(
      '[Campus Signal] Development App Check initialization failed:',
      errorMessage
    );
    return {
      status: 'unconfigured-dev',
      appCheck: null,
      message: `Development App Check initialization failed: ${errorMessage}`,
    };
  }
}
