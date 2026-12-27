import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Layout, NAV_ITEMS } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { BatchUploadPage } from './pages/BatchUploadPage';
import { BatchResultPage } from './pages/BatchResultPage';
import { WatermarkDesignerPage } from './pages/WatermarkDesignerPage';
import { BeforeAfterPage } from './pages/BeforeAfterPage';
import { ResizeStandardizePage } from './pages/ResizeStandardizePage';
import { PresetsLibraryPage } from './pages/PresetsLibraryPage';
import { PdfWatermarkPage } from './pages/PdfWatermarkPage';
import { JobHistoryPage } from './pages/JobHistoryPage';
import { AutomationHubPage } from './pages/AutomationHubPage';
import { SettingsPage } from './pages/SettingsPage';
import { brandTokens } from './config/brandTokens';
import { api, getStoredToken, setStoredToken } from './services/api';
import { generateSampleDemoImages } from './utils/sampleAssets';
import type {
  BatchResultPayload,
  DashboardStats,
  ScreenId,
  StudioConfig,
  UploadedPreviewFile,
  UserInfo,
  WatermarkPreset,
} from './types';

const VALID_SCREENS = new Set<ScreenId>(NAV_ITEMS.map((item) => item.id));

function resolveScreenFromLocation(): ScreenId {
  if (typeof window === 'undefined') return 'landing';
  const hashClean = window.location.hash.replace(/^#\/?/, '').trim() as ScreenId;
  if (VALID_SCREENS.has(hashClean)) return hashClean;
  const pathClean = window.location.pathname.replace(/^\/+|\/+$/g, '') as ScreenId;
  if (VALID_SCREENS.has(pathClean)) return pathClean;
  return 'landing';
}

const DEFAULT_CONFIG: StudioConfig = {
  presetId: 'pre_hutech_fb',
  presetName: 'HUTECH Facebook Post (1200×630)',
  watermarkType: 'TEXT',
  watermarkText: brandTokens.defaultWatermark,
  logoBase64: null,
  logoScale: 0.2,
  position: 'bottom-right',
  opacity: 0.65,
  fontSize: 32,
  rotation: 0,
  color: '#FFFFFF',
  targetWidth: 1200,
  targetHeight: 630,
  fitMode: 'cover',
  outputFormat: 'webp',
  quality: 84,
  prefix: 'HUTECH',
  namingPattern: '{prefix}_{preset}_{index}_{date}',
};

export const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenId>(() => resolveScreenFromLocation());
  const [user, setUser] = useState<UserInfo | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [storageMode, setStorageMode] = useState('memory-fallback');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [presets, setPresets] = useState<WatermarkPreset[]>([]);
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_CONFIG);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [files, setFiles] = useState<UploadedPreviewFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [batchResult, setBatchResult] = useState<BatchResultPayload | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const appliedDefaultRef = useRef(false);
  const filesRef = useRef<UploadedPreviewFile[]>([]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const navigate = useCallback((next: ScreenId) => {
    setScreen(next);
    if (typeof window !== 'undefined') {
      const targetHash = `#/${next}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    }
  }, []);

  useEffect(() => {
    const onPopOrHash = () => {
      setScreen(resolveScreenFromLocation());
    };
    window.addEventListener('hashchange', onPopOrHash);
    window.addEventListener('popstate', onPopOrHash);
    return () => {
      window.removeEventListener('hashchange', onPopOrHash);
      window.removeEventListener('popstate', onPopOrHash);
    };
  }, []);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    };
  }, []);

  const handleApplyPreset = useCallback((preset: WatermarkPreset) => {
    setLogoFile(null);
    setConfig((prev) => ({
      ...prev,
      presetId: preset.id,
      presetName: preset.name,
      watermarkType: preset.watermarkType,
      watermarkText: preset.watermarkText,
      logoBase64: preset.logoBase64 ?? null,
      position: preset.position,
      opacity: preset.opacity,
      fontSize: preset.fontSize,
      rotation: preset.rotation,
      color: preset.color,
      targetWidth: preset.targetWidth,
      targetHeight: preset.targetHeight,
      fitMode: preset.fitMode,
      outputFormat: preset.outputFormat,
      quality: preset.quality,
      namingPattern: preset.namingPattern,
    }));
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [h, s, p] = await Promise.all([
        api.health(),
        api.stats(),
        api.listPresets(),
      ]);
      setStorageMode(h.storage);
      setStats(s);
      setPresets(p.presets);

      if (!appliedDefaultRef.current && p.presets.length > 0) {
        appliedDefaultRef.current = true;
        const defaultPreset = p.presets.find((item) => item.isDefault);
        if (defaultPreset) {
          handleApplyPreset(defaultPreset);
        }
      }
    } catch {
      // Offline / unit-test mode fallback
    } finally {
      setStatsLoading(false);
    }
  }, [handleApplyPreset]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  // Real session restoration via GET /api/auth/me when a JWT exists
  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    let cancelled = false;
    api
      .me()
      .then((res) => {
        if (!cancelled) setUser(res.user);
      })
      .catch(() => {
        if (!cancelled) {
          setStoredToken(null);
          setUser(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthSuccess = (nextUser: UserInfo, token: string) => {
    setStoredToken(token);
    setUser(nextUser);
    setGlobalError(null);
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    setGlobalError(null);
    try {
      const res = await api.login('dat.lm@hutech.edu.vn', 'Hutech@2026');
      handleAuthSuccess(res.user, res.token);
    } catch (err) {
      setGlobalError(
        err instanceof Error ? err.message : 'Không thể đăng nhập nhanh Demo.'
      );
    } finally {
      setDemoLoading(false);
    }
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
    navigate('dashboard');
  };

  const handleAddFiles = (incoming: File[]) => {
    const wrapped = incoming.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setFiles((prev) => [...prev, ...wrapped]);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleClearFiles = () => {
    files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
  };

  const handleLoadSamples = async () => {
    const sampleFiles = await generateSampleDemoImages();
    handleAddFiles(sampleFiles);
  };

  const handleRunBatch = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setGlobalError(null);
    try {
      const res = await api.processBatch(
        files.map((f) => f.file),
        config,
        logoFile
      );
      setBatchResult(res);
      navigate('batch-result');
      await refreshData();
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Lỗi xử lý lô hình ảnh');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Layout
      activeScreen={screen}
      onNavigate={navigate}
      user={user}
      onDemoLogin={handleDemoLogin}
      demoLoading={demoLoading}
      onLogout={handleLogout}
      storageMode={storageMode}
      queuedCount={files.length}
    >
      {globalError && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between">
          <span>{globalError}</span>
          <button
            type="button"
            onClick={() => setGlobalError(null)}
            className="font-bold underline ml-3"
          >
            Đóng
          </button>
        </div>
      )}

      {screen === 'landing' && (
        <LandingPage
          onNavigate={navigate}
          onLoadSampleAndGo={async () => {
            await handleLoadSamples();
            navigate('batch-upload');
          }}
        />
      )}

      {screen === 'dashboard' && (
        <DashboardPage
          stats={stats}
          statsLoading={statsLoading}
          user={user}
          onAuthSuccess={handleAuthSuccess}
          onDemoLogin={handleDemoLogin}
          demoLoading={demoLoading}
          onNavigate={navigate}
        />
      )}

      {screen === 'batch-upload' && (
        <BatchUploadPage
          files={files}
          onAddFiles={handleAddFiles}
          onRemoveFile={handleRemoveFile}
          onClearFiles={handleClearFiles}
          onLoadSamples={handleLoadSamples}
          config={config}
          onChangeConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
          onRunBatch={handleRunBatch}
          processing={processing}
          onNavigate={navigate}
        />
      )}

      {screen === 'batch-result' && (
        <BatchResultPage result={batchResult} onNavigate={navigate} />
      )}

      {screen === 'watermark-designer' && (
        <WatermarkDesignerPage
          config={config}
          onChangeConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
          logoFile={logoFile}
          onChangeLogo={(file) => {
            setLogoFile(file);
            if (!file) {
              setConfig((prev) => ({ ...prev, logoBase64: null }));
            }
          }}
          sampleFile={files[0]}
          onNavigate={navigate}
        />
      )}

      {screen === 'before-after' && (
        <BeforeAfterPage
          sampleFile={files[0]}
          config={config}
          logoFile={logoFile}
          onLoadSamples={handleLoadSamples}
        />
      )}

      {screen === 'resize-standardize' && (
        <ResizeStandardizePage
          config={config}
          onChangeConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
          onNavigate={navigate}
        />
      )}

      {screen === 'presets-library' && (
        <PresetsLibraryPage
          presets={presets}
          currentConfig={config}
          logoFile={logoFile}
          user={user}
          onDemoLogin={handleDemoLogin}
          onRefreshPresets={refreshData}
          onApplyPreset={handleApplyPreset}
          onNavigate={navigate}
        />
      )}

      {screen === 'pdf-watermark' && (
        <PdfWatermarkPage onJobCreated={refreshData} />
      )}

      {screen === 'job-history' && (
        <JobHistoryPage
          user={user}
          onDemoLogin={handleDemoLogin}
          onJobDeleted={refreshData}
        />
      )}

      {screen === 'automation-hub' && (
        <AutomationHubPage user={user} onDemoLogin={handleDemoLogin} />
      )}

      {screen === 'settings' && (
        <SettingsPage
          user={user}
          presets={presets}
          onDemoLogin={handleDemoLogin}
          onNavigate={navigate}
          onApiKeyRotated={(newKey) =>
            setUser((prev) => (prev ? { ...prev, apiKey: newKey } : prev))
          }
          onRefreshPresets={refreshData}
        />
      )}
    </Layout>
  );
};

export default App;
