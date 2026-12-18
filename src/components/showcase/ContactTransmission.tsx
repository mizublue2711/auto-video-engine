import React, { useState } from 'react';
import { Mail, Phone, MapPin, Copy, Check, ExternalLink, Globe, Github, Linkedin, Camera, ArrowUp } from 'lucide-react';
import { Language } from '../../i18n/showcaseDict';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';

interface ContactTransmissionProps {
  currentLang: Language;
  onScrollToLobby?: () => void;
}

export const ContactTransmission: React.FC<ContactTransmissionProps> = ({
  currentLang,
  onScrollToLobby,
}) => {
  const [copied, setCopied] = useState(false);
  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;

  const copyEmail = () => {
    navigator.clipboard.writeText('mizu2711@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const labels = {
    en: {
      tag: '05 // TELEMETRY TRANSMISSION',
      title: 'CONNECT & *transmit*',
      desc: 'Direct communication line for enterprise consulting, spatial engineering, and Video-as-Code automation.',
      emailLabel: 'PRIMARY EMAIL',
      phoneLabel: 'SECURE TELEPHONE',
      locationLabel: 'BASE OF OPERATIONS',
      copyBtn: copied ? 'COPIED TO CLIPBOARD' : 'COPY EMAIL',
      channelsTitle: 'VERIFIED EXTERNAL CHANNELS',
    },
    kr: {
      tag: '05 // 텔레메트리 전송 & 협업',
      title: '프로젝트 문의 & *협업 채널*',
      desc: '엔터프라이즈 컨설팅, 3D 모션 그래픽 및 비디오 애즈 코드 자동화 시스템 구축 문의.',
      emailLabel: '공식 이메일',
      phoneLabel: '비즈니스 연락처',
      locationLabel: '활동 거점',
      copyBtn: copied ? '클립보드에 복사됨' : '이메일 주소 복사',
      channelsTitle: '공식 인증 외부 채널',
    },
    vi: {
      tag: '05 // TRUYỀN TÍN HIỆU & KẾT NỐI',
      title: 'KẾT NỐI *trực tiếp & hợp tác*',
      desc: 'Kênh liên lạc trực tiếp cho tư vấn giải pháp doanh nghiệp, kỹ thuật motion và tự động hóa Video-as-Code.',
      emailLabel: 'EMAIL CHÍNH THỨC',
      phoneLabel: 'ĐIỆN THOẠI TRỰC TIẾP',
      locationLabel: 'ĐỊA BÀN HOẠT ĐỘNG',
      copyBtn: copied ? 'ĐÃ SAO CHÉP VÀO BỘ NHỚ' : 'SAO CHÉP EMAIL',
      channelsTitle: 'HỆ THỐNG LIÊN KẾT CHÍNH THỨC',
    },
  }[currentLang];

  const channels = [
    {
      name: 'FRAMER PORTFOLIO',
      url: 'https://thuy-vu-designer.framer.website/',
      tag: 'FRAMER LIVE',
      icon: ExternalLink,
      color: '#00E5FF',
    },
    {
      name: 'ARTIFICIAL CRAFT',
      url: 'https://artificialcraft.space/',
      tag: 'SYSTEM HUB',
      icon: Globe,
      color: '#5322FF',
    },
    {
      name: 'LINKEDIN PROFILE',
      url: 'https://www.linkedin.com/in/thuy-thu-vu-271190/',
      tag: 'PROFILE',
      icon: Linkedin,
      color: '#3182F6',
    },
    {
      name: 'GITHUB CODEBASE',
      url: 'https://github.com/mizublue2711/auto-video-engine',
      tag: 'CODE REPO',
      icon: Github,
      color: '#10B981',
    },
    {
      name: 'UNSPLASH ARCHIVE',
      url: 'https://unsplash.com/@mizu2711',
      tag: 'PHOTO ARCHIVE',
      icon: Camera,
      color: '#E0E7FF',
    },
  ];

  return (
    <div id="contact" className="py-12 layout-shell">
      {/* SECTION HEADER */}
      <div className="mb-10 text-center md:text-left border-b border-[var(--line)] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 type-telemetry-tag text-[var(--fg-2)] px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--line)] mb-3">
            <span className="w-1.5 h-1.5 bg-[var(--accent)] ac-rec-dot" />
            <span>{labels.tag}</span>
          </div>
          <EditorialMixText
            as="h2"
            lang={editorialLang}
            className="type-section-display text-[var(--fg)] uppercase"
            text={labels.title}
          />
          <p className="text-sm md:text-base text-[var(--fg-2)] mt-2 max-w-2xl font-korean leading-[1.6]">
            {labels.desc}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-end gap-3">
          <div className="hidden md:flex items-center gap-2 type-telemetry-tag text-[var(--fg-3)]">
            <span>[ TRANSMISSION_READY • LAT 10.82°N // LNG 106.63°E ]</span>
          </div>
          {onScrollToLobby && (
            <button
              type="button"
              onClick={onScrollToLobby}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--surface-2)] border border-[var(--line)] hover:border-[var(--accent)] type-telemetry-tag text-[var(--fg)] transition-colors cursor-pointer"
            >
              <ArrowUp size={13} />
              <span>BACK TO LOBBY</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT: MONOCHROME CONTACT NODE (LAYERED FROSTED GLASS) */}
        <div
          style={{
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 1px 0 0 rgba(255, 255, 255, 0.05), 0 24px 64px -20px rgba(0, 0, 0, 0.84), 0 20px 54px -20px var(--project-ambient)',
          }}
          className="lg:col-span-7 glass-panel p-6 sm:p-8 relative"
        >
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-4 mb-6 type-telemetry-tag">
            <span className="text-[var(--fg)] font-semibold">NODE: THUY VU // MIZU2711</span>
            <span className="text-[var(--accent-sec)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[var(--accent-sec)] ac-rec-dot" />
              <span>ONLINE</span>
            </span>
          </div>

          <div className="divide-y divide-[var(--line)]">
            {/* Primary Email */}
            <div className="py-5 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="type-telemetry-tag text-[var(--fg-3)] flex items-center gap-1.5 mb-1">
                  <Mail size={12} className="text-[var(--accent)]" />
                  <span>{labels.emailLabel}</span>
                </div>
                <a
                  href="mailto:mizu2711@gmail.com"
                  className="font-mono text-base sm:text-lg text-[var(--fg)] font-semibold hover:text-[var(--accent-sec)] transition-colors whitespace-nowrap"
                >
                  mizu2711@gmail.com
                </a>
              </div>

              <button
                type="button"
                onClick={copyEmail}
                className="px-3.5 py-2 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--accent)] text-[var(--fg)] type-telemetry-tag flex items-center justify-center gap-1.5 transition-colors self-start sm:self-center cursor-pointer"
              >
                {copied ? <Check size={13} className="text-[var(--accent-sec)]" /> : <Copy size={13} />}
                <span>{labels.copyBtn}</span>
              </button>
            </div>

            {/* Telephone */}
            <div className="py-5 flex items-center justify-between">
              <div>
                <div className="type-telemetry-tag text-[var(--fg-3)] flex items-center gap-1.5 mb-1">
                  <Phone size={12} className="text-[var(--accent-sec)]" />
                  <span>{labels.phoneLabel}</span>
                </div>
                <a
                  href="tel:+84979203507"
                  className="font-mono text-base text-[var(--fg)] font-semibold hover:text-[var(--accent-sec)] transition-colors"
                >
                  +84 979 203 507
                </a>
              </div>
              <span className="type-telemetry-tag text-[var(--fg-3)] border border-[var(--line)] px-2 py-0.5">
                SECURE LINE
              </span>
            </div>

            {/* Base of Operations */}
            <div className="py-5 last:pb-0 flex items-center justify-between">
              <div>
                <div className="type-telemetry-tag text-[var(--fg-3)] flex items-center gap-1.5 mb-1">
                  <MapPin size={12} className="text-[var(--accent)]" />
                  <span>{labels.locationLabel}</span>
                </div>
                <div className="font-korean text-[14px] text-[var(--fg-2)]">
                  Ho Chi Minh City, Vietnam (Global Remote)
                </div>
              </div>
              <span className="type-telemetry-tag text-[var(--fg-3)]">
                UTC+7 // GLOBAL
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT: VERIFIED EXTERNAL CHANNELS (HAIRLINE DIVIDED) */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="type-telemetry-tag text-[var(--fg-3)] mb-3">
            {labels.channelsTitle}
          </div>

          <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {channels.map((ch) => {
              const Icon = ch.icon;
              return (
                <a
                  key={ch.name}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-4 flex items-center justify-between group transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} strokeWidth={1.5} className="text-[var(--fg-3)] group-hover:text-[var(--accent-sec)] transition-colors" />
                    <div>
                      <div className="font-display font-semibold text-sm text-[var(--fg)] group-hover:text-[var(--accent-sec)] transition-colors">
                        {ch.name}
                      </div>
                      <div className="type-telemetry-tag text-[10px] text-[var(--fg-3)] truncate max-w-[200px]">
                        {ch.url.replace('https://', '')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="type-telemetry-tag text-[10px] px-2 py-0.5 border border-[var(--line)] text-[var(--fg-3)] group-hover:border-[var(--accent)] group-hover:text-[var(--fg)] transition-colors">
                      {ch.tag}
                    </span>
                    <span className="text-[var(--accent-sec)] opacity-0 group-hover:opacity-100 transition-opacity">
                      ↗
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
