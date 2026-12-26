import React, { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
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
import { api } from './services/api';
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

const DEFAULT_CONFIG: StudioConfig = {
  presetId: 'pre_hutech_fb',
  presetName: 'HUTECH Facebook Post (1200×630)',
  watermarkType: 'TEXT',
  watermarkText: '© HUTECH IT • Nhóm 7',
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
  const [screen, setScreen] = useState<ScreenId>('landing');
  const [user, setUser] = useState<UserInfo | null>({
    id: 'usr_nhom7_lead',
    email: 'dat.lm@hutech.edu.vn',
    fullName: 'Lê Minh Đạt (Nhóm trưởng - Nhóm 7)',
    role: 'ADMIN',
    apiKey: 'mf_live_hutech_nhom7_2026',
  });
  const [storageMode, setStorageMode] = useState('memory-fallback');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [presets, setPresets] = useState<WatermarkPreset[]>([]);
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_CONFIG);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [files, setFiles] = useState<UploadedPreviewFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [batchResult, setBatchResult] = useState<BatchResultPayload | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const refreshData = async () => {
    try {
      const [h, s, p] = await Promise.all([
        api.health(),
        api.stats(),
        api.listPresets(),
      ]);
      setStorageMode(h.storage);
      setStats(s);
      setPresets(p.presets);
    } catch {
      // Offline / unit-test mode fallback
    }
  };

  useEffect(() => {
    void refreshData();
  }, []);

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
      setScreen('batch-result');
      await refreshData();
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Lỗi xử lý lô hình ảnh');
    } finally {
      setProcessing(false);
    }
  };

  const handleApplyPreset = (preset: WatermarkPreset) => {
    setConfig((prev) => ({
      ...prev,
      presetId: preset.id,
      presetName: preset.name,
      watermarkType: preset.watermarkType,
      watermarkText: preset.watermarkText,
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
  };

  const handleAuthSuccess = (nextUser: UserInfo, token: string) => {
    localStorage.setItem('markflow_token', token);
    setUser(nextUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('markflow_token');
    setUser(null);
    setScreen('dashboard');
  };

  return (
    <Layout
      activeScreen={screen}
      onNavigate={setScreen}
      user={user}
      onLogout={handleLogout}
      storageMode={storageMode}
      queuedCount={files.length}
    >
      {globalError && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between">
          <span>{globalError}</span>
          <button
            onClick={() => setGlobalError(null)}
            className="font-bold underline ml-3"
          >
            Đóng
          </button>
        </div>
      )}

      {screen === 'landing' && (
        <LandingPage
          onNavigate={setScreen}
          onLoadSampleAndGo={async () => {
            await handleLoadSamples();
            setScreen('batch-upload');
          }}
        />
      )}

      {screen === 'dashboard' && (
        <DashboardPage
          stats={stats}
          user={user}
          onAuthSuccess={handleAuthSuccess}
          onNavigate={setScreen}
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
          onNavigate={setScreen}
        />
      )}

      {screen === 'batch-result' && (
        <BatchResultPage result={batchResult} onNavigate={setScreen} />
      )}

      {screen === 'watermark-designer' && (
        <WatermarkDesignerPage
          config={config}
          onChangeConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
          logoFile={logoFile}
          onChangeLogo={setLogoFile}
          sampleFile={files[0]}
          onNavigate={setScreen}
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
          onNavigate={setScreen}
        />
      )}

      {screen === 'presets-library' && (
        <PresetsLibraryPage
          presets={presets}
          currentConfig={config}
          onRefreshPresets={refreshData}
          onApplyPreset={handleApplyPreset}
          onNavigate={setScreen}
        />
      )}

      {screen === 'pdf-watermark' && (
        <PdfWatermarkPage onJobCreated={refreshData} />
      )}

      {screen === 'job-history' && <JobHistoryPage />}

      {screen === 'automation-hub' && <AutomationHubPage />}

      {screen === 'settings' && (
        <SettingsPage
          user={user}
          presets={presets}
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
