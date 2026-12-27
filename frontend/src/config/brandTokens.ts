import rawTokens from '../../../shared-brand-kit/brand-tokens.json';

export interface BrandTokens {
  brand: string;
  primaryColor: string;
  defaultWatermark: string;
  pdfFooter: string;
  version: string;
}

export const brandTokens: BrandTokens = {
  brand: rawTokens.brand || 'HUTECH IT - Nhom 7',
  primaryColor: rawTokens.primaryColor || '#4F46E5',
  defaultWatermark: rawTokens.defaultWatermark || '© HUTECH IT • Nhóm 7',
  pdfFooter: rawTokens.pdfFooter || 'MarkFlow Studio • HUTECH CMP186',
  version: rawTokens.version || '1.0.0',
};
