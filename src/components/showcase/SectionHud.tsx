import React, { useMemo } from 'react';
import { BroadcastTimecodeHud, HudSectionMarker } from '../ui-primitives';
import { Language } from '../../i18n/showcaseDict';

interface SectionHudProps {
  currentLang: Language;
  activeProjectId: string;
  fps?: number;
  reducedMotion: boolean;
  onToggleMotion: () => void;
}

export const SectionHud: React.FC<SectionHudProps> = ({
  currentLang,
  activeProjectId,
  fps = 24,
  reducedMotion,
  onToggleMotion,
}) => {
  const sections: HudSectionMarker[] = useMemo(() => {
    if (currentLang === 'kr') {
      return [
        { id: 'hero', index: '01', label: '히어로 스테이지' },
        { id: 'brand-assets', index: '02', label: '전략 필라' },
        { id: 'character-cast', index: '03', label: '캐릭터 리그' },
        { id: 'pipeline', index: '04', label: '듀얼 트랙' },
        { id: 'telemetry', index: '05', label: '텔레메트리' },
        { id: 'storyboard', index: '06', label: '스토리보드' },
        { id: 'deliverables', index: '07', label: '납품 에셋' },
        { id: 'contact', index: '08', label: '컨택트' },
      ];
    }
    if (currentLang === 'vi') {
      return [
        { id: 'hero', index: '01', label: 'SÂN KHẤU VIDEO' },
        { id: 'brand-assets', index: '02', label: 'TRỤ CỘT CHIẾN LƯỢC' },
        { id: 'character-cast', index: '03', label: 'NHÂN VẬT & RIG' },
        { id: 'pipeline', index: '04', label: 'QUY TRÌNH KÉP' },
        { id: 'telemetry', index: '05', label: 'THÔNG SỐ ĐỘNG HỌC' },
        { id: 'storyboard', index: '06', label: 'STORYBOARD' },
        { id: 'deliverables', index: '07', label: 'BÀN GIAO' },
        { id: 'contact', index: '08', label: 'LIÊN HỆ' },
      ];
    }
    return [
      { id: 'hero', index: '01', label: 'HERO STAGE' },
      { id: 'brand-assets', index: '02', label: 'STRATEGIC PILLARS' },
      { id: 'character-cast', index: '03', label: 'CHARACTER CAST' },
      { id: 'pipeline', index: '04', label: 'DUAL-TRACK PIPELINE' },
      { id: 'telemetry', index: '05', label: 'TELEMETRY' },
      { id: 'storyboard', index: '06', label: 'STORYBOARD' },
      { id: 'deliverables', index: '07', label: 'DELIVERABLES' },
      { id: 'contact', index: '08', label: 'CONTACT' },
    ];
  }, [currentLang]);

  return (
    <BroadcastTimecodeHud
      sections={sections}
      fps={fps}
      accentColor="#5322FF"
      reducedMotion={reducedMotion}
      onToggleMotion={onToggleMotion}
      refreshKey={activeProjectId}
    />
  );
};
