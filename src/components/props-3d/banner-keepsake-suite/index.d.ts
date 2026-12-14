export interface KeepsakeRigSpecs {
  structure: string;
  metrics: string;
  ratioBreakdown: string;
  groundContact: string;
}

export interface KeepsakeBannerItem {
  id: string;
  label?: string;
  name?: string;
  platform?: string;
  previewUrl?: string;
  file?: string;
  aspectRatio?: string;
  ratio?: string;
  width?: number;
  height?: number;
  resolution?: string;
  fileName?: string;
  fileSize?: string;
  fileWeight?: string;
  viewBox?: string;
  downloadUrl?: string;
  psdUrl?: string;
  download?: string;
  downloadName?: string;
  downloadLabel?: string;
  specs?: {
    fileWeight?: string;
    safeZonePassed?: boolean;
  };
  rigSpecs?: KeepsakeRigSpecs;
}

export interface KeepsakeBannerSuiteConfig {
  containerSelector: string | HTMLElement;
  items?: KeepsakeBannerItem[];
  placements?: KeepsakeBannerItem[];
  downloads?: {
    packageZipUrl?: string;
    packageZipName?: string;
  } | null;
  tabLabel?: string;
  resolveAssetPath?: (path: string) => string;
  lang?: 'en' | 'vi' | 'ko' | 'kr';
  locale?: {
    keepsake?: Record<string, string>;
    [key: string]: unknown;
  } | null;
}

export declare class KeepsakeBannerSuite {
  constructor(config?: KeepsakeBannerSuiteConfig);
  mount(): void;
  toggle(): void;
  expand(): void;
  collapse(): void;
  computeLayout(): void;
  setLocale(localeDict?: Record<string, unknown> | null, lang?: string): void;
  destroy(): void;
}

export { KeepsakeBannerSuite as KeepsakeFolder };
