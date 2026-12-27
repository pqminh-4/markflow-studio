import fs from 'fs';
import path from 'path';

export interface BrandTokens {
  brand: string;
  primaryColor: string;
  defaultWatermark: string;
  pdfFooter: string;
  version: string;
}

const FALLBACK_BRAND_TOKENS: BrandTokens = {
  brand: 'HUTECH IT - Nhom 7',
  primaryColor: '#4F46E5',
  defaultWatermark: '© HUTECH IT • Nhóm 7',
  pdfFooter: 'MarkFlow Studio • HUTECH CMP186',
  version: '1.0.0',
};

function loadBrandTokens(): BrandTokens {
  const candidates = [
    path.resolve(__dirname, '../../../shared-brand-kit/brand-tokens.json'),
    path.resolve(process.cwd(), 'shared-brand-kit/brand-tokens.json'),
    path.resolve(process.cwd(), '../shared-brand-kit/brand-tokens.json'),
  ];

  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<BrandTokens>;
        return {
          brand: parsed.brand || FALLBACK_BRAND_TOKENS.brand,
          primaryColor: parsed.primaryColor || FALLBACK_BRAND_TOKENS.primaryColor,
          defaultWatermark:
            parsed.defaultWatermark || FALLBACK_BRAND_TOKENS.defaultWatermark,
          pdfFooter: parsed.pdfFooter || FALLBACK_BRAND_TOKENS.pdfFooter,
          version: parsed.version || FALLBACK_BRAND_TOKENS.version,
        };
      }
    } catch {
      // Fallback to next candidate
    }
  }

  return FALLBACK_BRAND_TOKENS;
}

export const brandTokens: BrandTokens = loadBrandTokens();
