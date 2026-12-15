import {
  CheckCircle2,
  Cloud,
  Cpu,
  Download,
  Info,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/navigation';
import { DeviceModelAvailabilityStatus } from '../../types/ai';

interface DeviceModelStatusPanelProps {
  deviceStatus: DeviceModelAvailabilityStatus;
  downloadProgress: number | null;
  downloadError: string | null;
  isDownloading: boolean;
  isSignedIn: boolean;
  cloudAiConsent: boolean;
  onRefreshAvailability: () => Promise<void>;
  onStartDeviceDownload: () => Promise<void>;
}

export function DeviceModelStatusPanel({
  deviceStatus,
  downloadProgress,
  downloadError,
  isDownloading,
  isSignedIn,
  cloudAiConsent,
  onRefreshAvailability,
  onStartDeviceDownload,
}: DeviceModelStatusPanelProps) {
  const effectivePolicyLabel = !isSignedIn
    ? 'Guest session: strictly on-device only (cloud AI disabled)'
    : cloudAiConsent
      ? 'Signed in · Cloud AI fallback consent enabled (prefers on-device)'
      : 'Signed in · Cloud AI consent is OFF (strictly on-device only)';

  const renderDeviceStatusLine = () => {
    switch (deviceStatus) {
      case 'checking':
        return 'Checking whether Chrome built-in on-device AI is available in this browser...';
      case 'available':
        return 'On-device model is ready in this browser. Requests will run locally on your device.';
      case 'downloadable':
        return 'This browser supports an on-device model, which has not been downloaded yet. Click "Download on-device model" below to prepare it locally.';
      case 'downloading':
        return 'On-device model download is in progress inside your browser.';
      case 'unsupported-browser':
        return 'This browser does not expose Chrome’s built-in LanguageModel API (Gemini Nano).';
      case 'unavailable':
        return 'On-device browser AI is unavailable on this device or browser configuration.';
    }
  };

  return (
    <section
      aria-labelledby="ai-runtime-status-heading"
      className="rounded-3xl border border-[#D7DFEA] bg-[#E8EDF4]/70 p-6 sm:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#B45309]">
            Hybrid AI Runtime & Privacy Status
          </p>
          <h2
            id="ai-runtime-status-heading"
            className="mt-1.5 font-serif text-xl font-semibold text-[#0F172A]"
          >
            On-Device Capability & Consent Controls
          </h2>
        </div>

        <button
          type="button"
          onClick={() => void onRefreshAvailability()}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#D7DFEA] bg-white px-4 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#F4F6F9] transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Recheck browser support</span>
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#D7DFEA] bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
            <Cpu className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>On-Device Model Status: {deviceStatus}</span>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
            {renderDeviceStatusLine()}
          </p>

          {(deviceStatus === 'downloadable' || deviceStatus === 'downloading') && (
            <div className="mt-3.5 space-y-2">
              <button
                type="button"
                disabled={isDownloading}
                onClick={() => void onStartDeviceDownload()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isDownloading
                    ? 'Downloading on-device model...'
                    : 'Download on-device model'}
                </span>
              </button>

              {downloadProgress !== null && (
                <div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#D7DFEA]">
                    <div
                      className="h-full bg-[#1E3A8A] transition-all duration-150"
                      style={{ width: `${Math.round(downloadProgress * 100)}%` }}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[11px] tabular-nums text-[#475569]">
                    Download progress: {Math.round(downloadProgress * 100)}%
                  </p>
                </div>
              )}
            </div>
          )}

          {deviceStatus === 'available' && (
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Local browser inference ready</span>
            </p>
          )}

          {downloadError && (
            <p role="alert" className="mt-2 text-xs font-medium text-[#B45309]">
              {downloadError}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#D7DFEA] bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
            {cloudAiConsent && isSignedIn ? (
              <Cloud className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>Inference & Privacy Mode</span>
          </div>
          <p className="mt-2.5 text-xs font-semibold text-[#0F172A]">
            {effectivePolicyLabel}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
            Cloud AI consent is off by default. When off (or signed out), Campus
            Signal uses <span className="font-mono">ONLY_ON_DEVICE</span> and
            never sends prompts to cloud servers. Reflection text always asks
            for a separate explicit confirmation before any cloud processing.
          </p>
          <div className="mt-3.5">
            {isSignedIn ? (
              <Link
                to={ROUTES.PROFILE}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Manage Cloud AI consent in Profile</span>
              </Link>
            ) : (
              <Link
                to={ROUTES.AUTH}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:text-[#B45309] transition-colors"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign in to manage cloud consent or private records</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
