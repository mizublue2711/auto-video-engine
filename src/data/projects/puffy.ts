// src/data/projects/puffy.ts
import { ProjectComprehensive } from '../types';

const PUFFY_R2_MASTER_URL =
  'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/puffy_master_commercial.mp4';

export const PUFFY_PROJECT_DATA: ProjectComprehensive = {
  // ─── BLOCK 1: HERO IDENTITY ───
  id: 'puffy',
  createdAt: '2026-12-14',
  brandLogo: {
    src: '/characters/Puffy/puffy_cloud_crest.svg',
    alt: 'PUFFY®',
    wordmark: 'PUFFY®',
  },
  lobbyClips: [
    {
      id: 'puffy-act01',
      title: 'PUFFY® — Act 01 Pipeline',
      tag: '01 // PUFFY • ACT 01',
      videoUrl: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act01_pipeline.mp4',
      posterUrl: '/storyboard/puffy/plate_02_act01_pipeline_flow.png',
    },
    {
      id: 'puffy-act03',
      title: 'PUFFY® — Core Explosion',
      tag: '02 // PUFFY • ACT 03',
      videoUrl: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act03_clip01_core_explosion_bloom.mp4',
      posterUrl: '/storyboard/puffy/plate_06_act03_mattress_anatomy.png',
    },
    {
      id: 'puffy-act02',
      title: 'PUFFY® — Japandi Royal',
      tag: '03 // PUFFY • ACT 02',
      videoUrl: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act02_shot08_hero_classic_japandi_royal.mp4',
      posterUrl: '/storyboard/puffy/plate_05_act02_bedroom_sanctuary.png',
    },
  ],
  title: 'PUFFY® — 63s Dual-Engine 3D Mattress Commercial',
  client: 'PUFFY® // AI CREATIVE ENGINE',
  categoryBadge: 'DUAL-ENGINE 3D COMMERCIAL (HYPERFRAMES + REMOTION)',
  themeColor: '#067A57',
  aspectRatio: '16:9',
  tagline: {
    vi: 'HyperFrames 2D Kinetic Pipeline → Three.js Bedroom & 10-Layer Royal Anatomy → Remotion 30fps Master (63.0s)',
    en: 'HyperFrames 2D Kinetic Pipeline → Three.js Bedroom & 10-Layer Royal Anatomy → Remotion 30fps Master (63.0s)',
    kr: 'HyperFrames 2D 키네틱 파이프라인 → Three.js 침실 & 10레이어 해부 → Remotion 30fps 마스터 (63.0초)',
  },
  heroSummary: {
    vi: 'Phim thương mại 63.0s (1,890 frames @ 30fps) kết hợp HyperFrames GSAP timeline xác định, 8 biến thể phòng ngủ 3D Three.js, giải phẫu nệm 10 lớp Puffy Royal 14" và khóa Zero Product Drift theo bộ token thương hiệu Puffy®.',
    en: 'A 63.0s (1,890 frames @ 30fps) commercial combining deterministic HyperFrames GSAP timelines, Three.js 3D bedroom permutations, 10-layer Puffy Royal 14" anatomy, and strict Zero Product Drift brand token governance.',
    kr: '결정론적 HyperFrames GSAP 타임라인, Three.js 3D 침실 변형, 10레이어 Puffy Royal 14" 해부 및 엄격한 Zero Product Drift 브랜드 거버넌스를 결합한 63.0초(1,890 프레임 @ 30fps) 커머셜.',
  },

  // ─── BLOCK 2: VIDEO ENGINE & TELEMETRY ───
  video: {
    type: 'mp4-direct',
    mp4Url: PUFFY_R2_MASTER_URL,
    durationInFrames: 1890,
    fps: 30,
  },
  telemetry: {
    fps: 30,
    totalFrames: 1890,
    renderTime: '63.02s MASTER',
    resolution: '1920 × 1080 (16:9)',
    audioSpec: 'AAC 48kHz • -0.0 dB Peak',
    linesOfCode: 2480,
  },

  // ─── BLOCK 3: STRATEGIC PILLARS ───
  strategicPillars: [
    {
      id: '01',
      category: {
        vi: 'ZERO PRODUCT DRIFT',
        en: 'ZERO PRODUCT DRIFT VAULT',
        kr: '제품 왜곡 제로 볼트',
      },
      title: {
        vi: 'Khóa Hình Học Nệm & Brand Tokens',
        en: 'Immutable Mattress Geometry & Brand Tokens',
        kr: '매트리스 지오메트리 & 브랜드 토큰 고정',
      },
      description: {
        vi: '100% hình khối nệm Cloud, Lux, Royal, đường chần bông và nhãn dệt thương hiệu được khóa cứng trong Central Asset Vault; AI chỉ dựng hậu cảnh môi trường.',
        en: '100% of Cloud, Lux, and Royal mattress geometry, quilting, and woven badges are frozen in the Central Asset Vault; generative AI is strictly isolated to environment backdrops.',
        kr: 'Cloud, Lux, Royal 매트리스 지오메트리와 퀄팅, 직조 배지를 Central Asset Vault에 고정하고 AI는 배경 환경 생성에만 제한합니다.',
      },
      checkpoints: {
        vi: [
          'Bảng màu chuẩn Navy Ink (#2B2F44), Ocean Teal (#067A57), Warm Linen (#E5E3DF)',
          'Logo clear space tối thiểu 30px mỗi cạnh, chiều rộng tối thiểu 80px',
          'Typography PT Serif (Headlines) & Mukta (Body/Specs)',
        ],
        en: [
          'Canonical palette: Navy Ink (#2B2F44), Ocean Teal (#067A57), Warm Linen (#E5E3DF)',
          'Logo clear space >= 30px per side, minimum width >= 80px',
          'Typography: PT Serif (Headlines) & Mukta (Body/Specs)',
        ],
        kr: [
          '표준 팔레트: Navy Ink (#2B2F44), Ocean Teal (#067A57), Warm Linen (#E5E3DF)',
          '로고 여백 각 면 30px 이상, 최소 폭 80px 준수',
          '서체: PT Serif (헤드라인) & Mukta (본문/스펙)',
        ],
      },
    },
    {
      id: '02',
      category: {
        vi: 'CƠ CHẾ KÉP HYPERFRAMES',
        en: 'DUAL-ENGINE HYPERFRAMES + REMOTION',
        kr: '듀얼 엔진 파이프라인',
      },
      title: {
        vi: 'HyperFrames 2D Kinetic → Remotion 4-Act Master',
        en: 'HyperFrames 2D Kinetic → Remotion 4-Act Master',
        kr: 'HyperFrames 2D 키네틱 → Remotion 4막 마스터',
      },
      description: {
        vi: 'HyperFrames dựng toàn bộ đồ họa chữ động 160px, sơ đồ Node Pipeline và nhịp Lux Anomaly qua GSAP paused:true, xuất MP4 30fps nạp trực tiếp vào <OffthreadVideo /> của Remotion.',
        en: 'HyperFrames renders 160px kinetic typography, Node Pipeline graphs, and the Lux Anomaly gate via deterministic paused GSAP timelines, feeding clean 30fps H.264 MP4s into Remotion <OffthreadVideo />.',
        kr: 'HyperFrames가 결정론적 GSAP 타임라인으로 160px 키네틱 타이포와 노드 그래프를 렌더링하고 Remotion <OffthreadVideo />로 무손실 합성합니다.',
      },
      checkpoints: {
        vi: [
          'Act 01A (0–494f): Slam Hook + Pipeline Flow + Lux +50.2cm Anomaly',
          'Act 01B (495–824f): 4-Tier Frosted Glass Wool Meadow Stage',
          'Act 04 (1425–1889f): BlackRockStage → MacBookPro3DStage Interactive Outro',
        ],
        en: [
          'Act 01A (0–494f): Slam Hook + Pipeline Flow + Lux +50.2cm Anomaly',
          'Act 01B (495–824f): 4-Tier Frosted Glass Wool Meadow Stage',
          'Act 04 (1425–1889f): BlackRockStage → MacBookPro3DStage Interactive Outro',
        ],
        kr: [
          'Act 01A (0–494f): 슬램 훅 + 파이프라인 플로우 + Lux +50.2cm 이상 감지',
          'Act 01B (495–824f): 4단 프로스트 글래스 양모 초원 스테이지',
          'Act 04 (1425–1889f): BlackRockStage → MacBookPro3DStage 인터랙티브 아웃트로',
        ],
      },
    },
    {
      id: '03',
      category: {
        vi: 'HEADLESS 3D & HARDENED QA',
        en: 'HEADLESS THREE.JS & HARDENED QA',
        kr: '헤드리스 3D & 하드닝 QA',
      },
      title: {
        vi: 'Transcode H.264 Xác Định & Chống Nhấp Nháy 3D',
        en: 'Deterministic H.264 Transcode & 3D Flicker Guard',
        kr: '결정론적 H.264 트랜스코딩 & 3D 플리커 방지',
      },
      description: {
        vi: 'Toàn bộ cảnh quay trình duyệt 3D (Bedroom Sanctuary & 10-Layer Royal Anatomy) được transcode sang H.264 yuv420p keyframe cố định (-g 15) và kẹp toàn bộ đường cong interpolate().',
        en: 'All headless Chromium WebGL captures (Bedroom Sanctuary & 10-Layer Royal Anatomy) are transcoded to deterministic H.264 yuv420p (-g 15 +faststart) with clamped interpolate() curves and damping: 26 springs.',
        kr: '헤드리스 Chromium WebGL 캡처(침실 생츄어리 & 10레이어 로얄 해부)를 고정 키프레임 H.264(-g 15)로 트랜스코딩하고 보간 커브를 클램핑했습니다.',
      },
      checkpoints: {
        vi: [
          '8 biến thể Bedroom Sanctuary (Kyoto, Milan, Solace) khóa spline camera',
          '10 lớp Puffy Royal (14", 7.0/10 Targeted Support) bóc tách đồng bộ',
          'Audio Gatekeeper pass: AAC 48kHz, -0.0 dB peak, R2 CDN HTTP 200',
        ],
        en: [
          '8 Bedroom Sanctuary permutations (Kyoto, Milan, Solace) on locked camera spline',
          '10-layer Puffy Royal (14", 7.0/10 Targeted Support) exploded stack',
          'Audio Gatekeeper pass: AAC 48kHz, -0.0 dB peak, R2 CDN HTTP 200',
        ],
        kr: [
          '고정 카메라 스플라인 기반 8종 침실 변형(Kyoto, Milan, Solace)',
          '10레이어 Puffy Royal(14", 7.0/10 타겟 서포트) 분해 스택',
          'Audio Gatekeeper 통과: AAC 48kHz, -0.0 dB 피크, R2 CDN HTTP 200',
        ],
      },
    },
  ],

  // ─── BLOCK 4: CANONICAL ENTITY CAST & TECHNICAL DIAGRAMS ───
  characterCastRigs: [
    {
      id: 'puffy-cloud-mattress',
      name: {
        vi: 'Puffy Cloud — Nệm Bọt Nhớ 10" (Clean Plate)',
        en: 'Puffy Cloud — 10" Memory Foam Mattress (Clean)',
        kr: 'Puffy Cloud — 10" 메모리 폼 매트리스 (클린)',
      },
      roleTag: {
        vi: 'ACT 0–1 // THỰC THỂ SẢN PHẨM CỐT LÕI',
        en: 'ACT 0–1 // CORE MATTRESS ENTITY',
        kr: 'ACT 0–1 // 핵심 매트리스 엔티티',
      },
      fileName: 'puffy_cloud_mattress.png',
      fileSize: '56.4 KB',
      ratio: '1200 × 675 PNG Plate',
      svgUrl: '/characters/Puffy/puffy_cloud_mattress.png',
      viewBox: '0 0 1200 675',
      specs: {
        vi: {
          structure: 'Bản clean cutout góc 45° của dòng Puffy Cloud với bề mặt chần đám mây và viền ống xanh Navy Ink.',
          metrics: 'Xuất hiện tại Act 01 Pipeline Flow Track & Act 02 Japandi Bedroom.',
          ratioBreakdown: 'Tỷ lệ 16:9 (1200×675) giữ nguyên cấu trúc đường may và nhãn dệt.',
          groundContact: 'Tiếp xúc phẳng trên sàn đồng cỏ len và khung giường Kyoto.',
        },
        en: {
          structure: 'Clean 45° cutout plate of the Puffy Cloud mattress featuring cloud quilting and Navy Ink piping.',
          metrics: 'Featured in Act 01 Pipeline Flow Track & Act 02 Japandi Bedroom.',
          ratioBreakdown: '16:9 (1200×675) plate preserving exact stitching and woven badge.',
          groundContact: 'Flush contact on the Wool Meadow stage and Kyoto bed frame.',
        },
        kr: {
          structure: '구름 퀄팅과 Navy Ink 파이핑이 적용된 Puffy Cloud 45° 클린 컷아웃 플레이트.',
          metrics: 'Act 01 파이프라인 트랙 및 Act 02 Japandi 침실에 등장.',
          ratioBreakdown: '스티치와 직조 배지를 보존하는 16:9 (1200×675) 플레이트.',
          groundContact: '양모 초원 스테이지 및 Kyoto 침대 프레임에 밀착 접지.',
        },
      },
    },
    {
      id: 'puffy-lux-mattress',
      name: {
        vi: 'Puffy Lux Hybrid — Nệm Lai 12" (Clean Plate)',
        en: 'Puffy Lux Hybrid — 12" Hybrid Mattress (Clean)',
        kr: 'Puffy Lux Hybrid — 12" 하이브리드 매트리스 (클린)',
      },
      roleTag: {
        vi: 'ACT 0–2 // THỰC THỂ LUX HYBRID',
        en: 'ACT 0–2 // LUX HYBRID ENTITY',
        kr: 'ACT 0–2 // 럭스 하이브리드 엔티티',
      },
      fileName: 'puffy_lux_mattress.png',
      fileSize: '67.5 KB',
      ratio: '1200 × 675 PNG Plate',
      svgUrl: '/characters/Puffy/puffy_lux_mattress.png',
      viewBox: '0 0 1200 675',
      specs: {
        vi: {
          structure: 'Nệm Puffy Lux Hybrid 12" với hệ lò xo túi độc lập và lớp làm mát Plush Contouring.',
          metrics: 'Đối tượng kiểm tra Lux +50.2cm Shadow Anomaly tại Act 01A & Nordic Bedroom Act 02.',
          ratioBreakdown: 'Tỷ lệ 16:9 (1200×675) tách nền sạch tuyệt đối.',
          groundContact: 'Khóa trục tọa độ sàn cho phép hiệu chỉnh bóng đổ tiếp xúc chính xác.',
        },
        en: {
          structure: 'Puffy Lux Hybrid 12" mattress with pocketed coils and Plush Contouring cooling layers.',
          metrics: 'Subject of the Lux +50.2cm Shadow Anomaly gate in Act 01A & Nordic Bedroom Act 02.',
          ratioBreakdown: '16:9 (1200×675) alpha-isolated clean cutout.',
          groundContact: 'Locked floor axis enabling deterministic contact-shadow calibration.',
        },
        kr: {
          structure: '포켓 코일과 Plush Contouring 쿨링 레이어가 결합된 Puffy Lux Hybrid 12" 매트리스.',
          metrics: 'Act 01A Lux +50.2cm 섀도우 이상 감지 및 Act 02 Nordic 침실의 핵심 대상.',
          ratioBreakdown: '알파 분리된 16:9 (1200×675) 클린 컷아웃.',
          groundContact: '정밀한 접지 그림자 보정을 위한 바닥 축 고정.',
        },
      },
    },
    {
      id: 'puffy-royal-mattress',
      name: {
        vi: 'Puffy Royal Hybrid — Nệm Hoàng Gia 14" (Clean Plate)',
        en: 'Puffy Royal Hybrid — 14" Flagship Mattress (Clean)',
        kr: 'Puffy Royal Hybrid — 14" 플래그십 매트리스 (클린)',
      },
      roleTag: {
        vi: 'ACT 2–3 // FLAGSHIP 10 LỚP',
        en: 'ACT 2–3 // 10-LAYER FLAGSHIP',
        kr: 'ACT 2–3 // 10레이어 플래그십',
      },
      fileName: 'puffy_royal_mattress.png',
      fileSize: '70.7 KB',
      ratio: '1200 × 675 PNG Plate',
      svgUrl: '/characters/Puffy/puffy_royal_mattress.png',
      viewBox: '0 0 1200 675',
      specs: {
        vi: {
          structure: 'Phiên bản flagship 14" với 10 lớp cấu trúc và vùng nâng đỡ 5-Zone Cloud Breeze™.',
          metrics: 'Nhân vật trung tâm của Act 03 Exploded 10-Layer Anatomy (7.0/10 Targeted Support).',
          ratioBreakdown: 'Tỷ lệ 16:9 (1200×675) đồng bộ khớp với bản mesh 3D.',
          groundContact: 'Neo trên khung giường Milan và bệ BlackRockStage.',
        },
        en: {
          structure: '14" flagship mattress featuring 10-layer architecture and 5-Zone Cloud Breeze™ support.',
          metrics: 'Centerpiece of Act 03 Exploded 10-Layer Anatomy (7.0/10 Targeted Support).',
          ratioBreakdown: '16:9 (1200×675) matching 3D mesh proportions.',
          groundContact: 'Anchored on the Milan bed frame and Dark-Void Lab pedestal.',
        },
        kr: {
          structure: '10레이어 구조와 5-Zone Cloud Breeze™ 서포트를 갖춘 14" 플래그십 매트리스.',
          metrics: 'Act 03 10레이어 분해 해부(7.0/10 타겟 서포트)의 중심 모델.',
          ratioBreakdown: '3D 메쉬 비율과 일치하는 16:9 (1200×675) 플레이트.',
          groundContact: 'Milan 침대 프레임 및 랩 페데스탈에 안착.',
        },
      },
    },
    {
      id: 'puffy-sheep-flock',
      name: {
        vi: 'Puffy Sheep Flock — Đàn Cừu Đồng Cỏ Len (Act 01B)',
        en: 'Puffy Sheep Flock — Wool Meadow Herd (Act 01B)',
        kr: 'Puffy 양 떼 — 울 메도우 (Act 01B)',
      },
      roleTag: {
        vi: 'ACT 1 // THỰC THỂ ĐỒNG CỎ',
        en: 'ACT 1 // MEADOW FLOCK PASS',
        kr: 'ACT 1 // 초원 양 떼 패스',
      },
      fileName: 'puffy_sheep_flock.png',
      fileSize: '59.8 KB',
      ratio: '1200 × 675 PNG Plate',
      svgUrl: '/characters/Puffy/puffy_sheep_flock.png',
      viewBox: '0 0 1200 675',
      specs: {
        vi: {
          structure: 'Lớp tách RGBA đàn cừu đồng cỏ (pass02_sheep_flock) đại diện cho nguyên liệu len tự nhiên.',
          metrics: 'Chuyển động parallax giữa tầng sương và tấm kính mờ 4-Tier trong Act 01B.',
          ratioBreakdown: 'Tỷ lệ 16:9 (1200×675) nền trong suốt.',
          groundContact: 'Bố trí trên dải đồi trung cảnh Z-depth của Wool Meadow Stage.',
        },
        en: {
          structure: 'RGBA isolated sheep flock layer (pass02_sheep_flock) symbolizing natural blended wool.',
          metrics: 'Parallaxes between dawn mist and the 4-tier frosted glass slates in Act 01B.',
          ratioBreakdown: 'Transparent 16:9 (1200×675) multi-pass asset.',
          groundContact: 'Positioned on the mid-ground hill plane in Wool Meadow Stage.',
        },
        kr: {
          structure: '천연 블렌디드 울을 상징하는 RGBA 분리 양 떼 레이어(pass02_sheep_flock).',
          metrics: 'Act 01B에서 안개와 4단 프로스트 글래스 사이를 패럴랙스 이동.',
          ratioBreakdown: '투명 배경 16:9 (1200×675) 멀티패스 에셋.',
          groundContact: '울 메도우 스테이지 중경 언덕 평면에 배치.',
        },
      },
    },
    {
      id: 'puffy-bedroom-sanctuary',
      name: {
        vi: 'Bedroom Sanctuary — Phòng Ngủ 3D Three.js (Act 02)',
        en: 'Bedroom Sanctuary — 3D Three.js Stage (Act 02)',
        kr: '베드룸 생츄어리 — Three.js 3D 무대 (Act 02)',
      },
      roleTag: {
        vi: 'ACT 2 // KHÔNG GIAN KIẾN TRÚC 3D',
        en: 'ACT 2 // 3D ARCHITECTURAL STAGE',
        kr: 'ACT 2 // 3D 건축 스테이지',
      },
      fileName: 'puffy_bedroom_sanctuary.png',
      fileSize: '503.9 KB',
      ratio: '1200 × 675 PNG Frame',
      svgUrl: '/characters/Puffy/puffy_bedroom_sanctuary.png',
      viewBox: '0 0 1200 675',
      specs: {
        vi: {
          structure: 'Cảnh phòng ngủ Classic Japandi với khung giường Milan, nệm Puffy Royal và ánh sáng IBL tự nhiên.',
          metrics: 'Trích xuất từ shot08_hero_classic_japandi_royal.mp4 (240 frames @ 30fps).',
          ratioBreakdown: 'Tỷ lệ 16:9 (1200×675) từ quỹ đạo camera BEDROOM_SPLINE.',
          groundContact: 'Bóng đổ PBR đồng bộ trên sàn gỗ và thảm đay.',
        },
        en: {
          structure: 'Classic Japandi bedroom environment featuring Milan bed frame, Puffy Royal mattress, and calibrated IBL.',
          metrics: 'Extracted from shot08_hero_classic_japandi_royal.mp4 (240 frames @ 30fps).',
          ratioBreakdown: '16:9 (1200×675) frame along BEDROOM_SPLINE camera trajectory.',
          groundContact: 'PBR contact shadows grounded across timber floor and jute rug.',
        },
        kr: {
          structure: 'Milan 침대 프레임, Puffy Royal 매트리스, IBL 조명이 적용된 클래식 Japandi 침실 3D 씬.',
          metrics: 'shot08_hero_classic_japandi_royal.mp4(240프레임 @ 30fps)에서 추출.',
          ratioBreakdown: 'BEDROOM_SPLINE 카메라 궤적의 16:9 (1200×675) 프레임.',
          groundContact: '원목 바닥 및 황마 러그 위 PBR 접지 그림자 정합.',
        },
      },
    },
    {
      id: 'puffy-cloud-crest',
      name: {
        vi: 'Puffy Cloud Crest — Huy Hiệu Vector Đám Mây',
        en: 'Puffy Cloud Crest — Vector Brand Mark',
        kr: 'Puffy 클라우드 크레스트 — 벡터 마크',
      },
      roleTag: {
        vi: 'BRAND IDENTITY // VECTOR SVG',
        en: 'BRAND IDENTITY // VECTOR SVG',
        kr: '브랜드 아이덴티티 // 벡터 SVG',
      },
      fileName: 'puffy_cloud_crest.svg',
      fileSize: '0.8 KB',
      ratio: 'Vector SVG (Scalable)',
      svgUrl: '/characters/Puffy/puffy_cloud_crest.svg',
      viewBox: '0 0 240 120',
      specs: {
        vi: {
          structure: 'Biểu tượng đám mây Puffy® vector thuần tuân thủ clear space tối thiểu 30px.',
          metrics: 'Nhúng xuyên suốt Act 01B, HUD Act 02 và khung Safari Act 04.',
          ratioBreakdown: 'SVG không mất nét ở mọi độ phân giải từ 80px đến 4K.',
          groundContact: 'Neo góc trên bên trái trong lưới an toàn thương hiệu.',
        },
        en: {
          structure: 'Pure vector Puffy® cloud crest enforcing >= 30px clear space per side.',
          metrics: 'Composited across Act 01B, Act 02 HUD, and Act 04 Safari viewport.',
          ratioBreakdown: 'Resolution-independent SVG scaling from 80px minimum width to 4K.',
          groundContact: 'Anchored in the top-left brand safety grid.',
        },
        kr: {
          structure: '각 면 30px 이상 여백 규정을 준수하는 순수 벡터 Puffy® 클라우드 마크.',
          metrics: 'Act 01B, Act 02 HUD 및 Act 04 Safari 뷰포트 전반에 합성.',
          ratioBreakdown: '최소 80px부터 4K까지 무손실 확장 가능한 SVG.',
          groundContact: '좌상단 브랜드 안전 그리드에 고정.',
        },
      },
    },
    {
      id: 'puffy-macbook-outro',
      name: {
        vi: 'MacBookPro3DStage — Sân Khấu Tương Tác (Act 04)',
        en: 'MacBookPro3DStage — Interactive WebApp Stage (Act 04)',
        kr: 'MacBookPro3DStage — 인터랙티브 웹앱 무대 (Act 04)',
      },
      roleTag: {
        vi: 'ACT 4 // OUTRO TƯƠNG TÁC 3D',
        en: 'ACT 4 // 3D INTERACTIVE OUTRO',
        kr: 'ACT 4 // 3D 인터랙티브 아웃트로',
      },
      fileName: 'puffy_macbook_outro.png',
      fileSize: '661.8 KB',
      ratio: '1200 × 675 PNG Frame',
      svgUrl: '/characters/Puffy/puffy_macbook_outro.png',
      viewBox: '0 0 1200 675',
      specs: {
        vi: {
          structure: 'Bệ đá BlackRockStage đỡ MacBookPro3DStage hiển thị giao diện Safari WebApp 3D thời gian thực.',
          metrics: 'Cú máy Cliff-to-Screen 3 pha kèm CyberpunkMasterCtaButton tại Act 04.',
          ratioBreakdown: 'Tỷ lệ 16:9 (1200×675) trích từ master frame cuối Act 04.',
          groundContact: 'Đặt vững trên mặt đá núi lửa 3D với ánh sáng viền neon.',
        },
        en: {
          structure: 'BlackRockStage pedestal supporting MacBookPro3DStage running the live Safari 3D WebApp UI.',
          metrics: '3-phase Cliff-to-Screen camera swoop paired with CyberpunkMasterCtaButton in Act 04.',
          ratioBreakdown: '16:9 (1200×675) frame captured from Act 04 master timeline.',
          groundContact: 'Seated on the 3D volcanic pedestal with rim neon lighting.',
        },
        kr: {
          structure: '실시간 Safari 3D 웹앱 UI를 구동하는 MacBookPro3DStage 및 BlackRockStage 페데스탈.',
          metrics: 'Act 04의 3단계 Cliff-to-Screen 카메라 스우프 및 CyberpunkMasterCtaButton.',
          ratioBreakdown: 'Act 04 마스터 타임라인에서 캡처한 16:9 (1200×675) 프레임.',
          groundContact: '네온 림 라이팅이 적용된 3D 화산암 페데스탈 위에 안착.',
        },
      },
    },
  ],

  // ─── BLOCK 5: DUAL-TRACK ARCHITECTURE ───
  architecture: {
    visualTrack: {
      tool: 'HyperFrames + Playwright Headless Three.js + Python Vault',
      role: {
        vi: 'Dựng kinetic 2D GSAP (paused:true), chụp chuỗi WebGL Bedroom Sanctuary & 10-Layer Anatomy, và khóa cutout sạch không sai lệch sản phẩm.',
        en: 'Generates deterministic GSAP 2D kinetics, captures headless Chromium Three.js Bedroom & 10-Layer Anatomy passes, and isolates Zero-Drift product cutouts.',
        kr: '결정론적 GSAP 2D 키네틱 생성, 헤드리스 Three.js 침실/해부 패스 캡처, Zero-Drift 제품 컷아웃 분리를 담당합니다.',
      },
    },
    codeTrack: {
      tool: 'Remotion 4.0 Master Compositor + Zod Brand Governance',
      role: {
        vi: 'Hợp nhất 4 Act (1,890f @ 30fps) trên timeline xác định, áp luma mist transition, trộn BGM + Vocal/SFX AAC 48kHz và kiểm định schema.',
        en: 'Masters all 4 Acts (1,890f @ 30fps) on a deterministic timeline with luma mist transitions, AAC 48kHz audio mixing, and Zod brand-token validation.',
        kr: '4막(1,890f @ 30fps) 전체를 결정론적 타임라인으로 통합하고 루마 미스트 전환, AAC 48kHz 오디오 믹싱 및 Zod 스키마 검증을 수행합니다.',
      },
    },
    guardrails: [
      'Zero Product Drift: 100% mattress geometry, quilting & badges immutable',
      'Brand Token Authority: Navy Ink #2B2F44, Ocean Teal #067A57, Warm Linen #E5E3DF',
      'WebM Seek Stutter Fix: H.264 yuv420p bt709 (-g 15 -keyint_min 15 +faststart)',
      '3D Flicker Protection: Clamped interpolate() curves + spring damping: 26',
      'CSS Blur Cap: Dynamic backdrop-filter replaced; blur() strictly < 10px',
      'Audio Gatekeeper Verified: AAC 48kHz stereo, mean -16.3 dB, peak -0.0 dB',
      'Cloudflare R2 CDN Verified: HTTP 200 OK (46.6 MiB master offloaded from Pages)',
    ],
  },

  pipelineRunbook: {
    sectionBadge: 'PUFFY® // DUAL-ENGINE 30FPS MASTER',
    snippets: [
      {
        id: 'puffy-master-composition',
        filePath: 'pipelines/remotion/src/PuffyMasterCommercial.tsx',
        language: 'tsx',
        title: {
          vi: 'Composition Master 4 Act (1920×1080 @ 30fps, 1,890 Frames)',
          en: '4-Act Master Composition (1920×1080 @ 30fps, 1,890 Frames)',
          kr: '4막 마스터 컴포지션 (1920×1080 @ 30fps, 1,890 프레임)',
        },
        code: `// 1920x1080 @ 30fps | Total: 1,890 frames (63.0s)
export const PuffyMasterCommercial: React.FC<PuffyMasterProps> = (props) => (
  <AbsoluteFill style={{ backgroundColor: brandTokens.colors.primary.warm_linen.hex }}>
    <Series>
      <Series.Sequence durationInFrames={825}>
        <Act01MasterComposition {...props.scenes.scene1} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={300}>
        <Act02BedroomSanctuaryComposition {...props.scenes.scene2} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={300}>
        <Act03MattressAnatomyComposition {...props.scenes.scene3} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={465}>
        <BlackRockStage>
          <MacBookPro3DStage {...props.scenes.scene4} />
        </BlackRockStage>
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);`,
      },
      {
        id: 'puffy-config-tokens',
        filePath: 'site-configs/puffy/config.json',
        language: 'json',
        title: {
          vi: 'Handover Config & Brand Tokens (Zero Product Drift)',
          en: 'Handover Config & Brand Tokens (Zero Product Drift)',
          kr: '핸드오버 설정 & 브랜드 토큰 (Zero Product Drift)',
        },
        code: `{
  "tenantId": "puffy",
  "runtime": { "fps": 30, "width": 1920, "height": 1080 },
  "palette": {
    "navy_ink": "#2B2F44",
    "ocean_teal": "#067A57",
    "warm_linen": "#E5E3DF"
  },
  "logo_geometry": { "minimum_clear_space_px": 30, "minimum_width_px": 80 },
  "scenes": {
    "scene1": { "durationInFrames": 825, "subtitle": "Act 01 — Wool Meadow Stage" },
    "scene2": { "durationInFrames": 300, "appScreenTitle": "Best Cooling Mattress 2026" },
    "scene3": { "durationInFrames": 300, "studyMetricValue": "7.0 / 10" },
    "scene4": { "durationInFrames": 465, "cardHolderName": "PUFFY ROYAL HYBRID" }
  }
}`,
      },
    ],
  },

  // ─── BLOCK 6: STORYBOARD, BEHIND THE SEAMS & PRODUCTION BLUEPRINT ───
  sceneMatrix: [
    {
      cutNumber: 'CUT 01',
      frameRange: 'Frame 0 – 90 (0.0s – 3.0s)',
      title: {
        vi: 'Act 01A: Slam Hook & Cyber Trigger',
        en: 'Act 01A: Slam Hook & Cyber Trigger',
        kr: 'Act 01A: 슬램 훅 & 사이버 트리거',
      },
      visualPrompt: 'HyperFrames scene_01_slam_hook.html — 160px Slam Typography with Cyber Trigger pulse',
      koreanDialogue: '완벽한 수면을 위한 첫 번째 코드',
      translation: {
        vi: 'Mở màn Slam Typography 160px kích hoạt quy trình Video-as-Code.',
        en: '160px Slam Typography opening hook triggering the Video-as-Code pipeline.',
        kr: 'Video-as-Code 파이프라인을 가동하는 160px 슬램 타이포 오프닝 훅.',
      },
      remotionPhysics: 'HyperFrames GSAP paused:true -> Remotion <OffthreadVideo /> @ 30fps',
    },
    {
      cutNumber: 'CUT 02',
      frameRange: 'Frame 90 – 290 (3.0s – 9.67s)',
      title: {
        vi: 'Act 01A: Node Pipeline Flow & 200 OK',
        en: 'Act 01A: Node Pipeline Flow & 200 OK',
        kr: 'Act 01A: 노드 파이프라인 플로우 & 200 OK',
      },
      visualPrompt: 'HyperFrames scene_02_pipeline_flow.html — Master Repo + Cloud & Royal tracks, SVG Bezier laser sweep',
      koreanDialogue: '마스터 저장소와 제품 트랙 동기화 200 OK',
      translation: {
        vi: 'Luồng dữ liệu Master Repo kết nối Cloud & Royal với xung laser SVG và trạng thái 200 OK.',
        en: 'Master Repo routing Cloud & Royal tracks with SVG Bezier laser sweep and 200 OK gate.',
        kr: '마스터 저장소가 Cloud & Royal 트랙을 SVG 레이저 스윕과 200 OK 게이트로 연결합니다.',
      },
      remotionPhysics: 'SVG strokeDashoffset Bezier pulse + deterministic 30fps frame sync',
    },
    {
      cutNumber: 'CUT 03',
      frameRange: 'Frame 290 – 495 (9.67s – 16.5s)',
      title: {
        vi: 'Act 01A: Lux +50.2cm Anomaly & Macro Dive',
        en: 'Act 01A: Lux +50.2cm Anomaly & Macro Dive',
        kr: 'Act 01A: Lux +50.2cm 이상 감지 & 매크로 다이브',
      },
      visualPrompt: 'HyperFrames scene_03_lux_anomaly.html — Decoupled shadow anomaly detection + Decision Gate + Dive to #0B0D11',
      koreanDialogue: '오차 감지 및 결정 게이트 통과',
      translation: {
        vi: 'Phát hiện sai lệch bóng đổ Lux +50.2cm, qua Decision Gate và lao vào nền tối #0B0D11.',
        en: 'Detects Lux +50.2cm decoupled shadow anomaly, clears Decision Gate, and dives to #0B0D11.',
        kr: 'Lux +50.2cm 그림자 이상을 감지하고 결정 게이트를 거쳐 #0B0D11로 다이브합니다.',
      },
      remotionPhysics: 'GSAP scale dive + Remotion Audio sub_bass_slam.wav sync',
    },
    {
      cutNumber: 'CUT 04',
      frameRange: 'Frame 495 – 825 (16.5s – 27.5s)',
      title: {
        vi: 'Act 01B: 4-Tier Wool Meadow Stage',
        en: 'Act 01B: 4-Tier Wool Meadow Stage',
        kr: 'Act 01B: 4단 울 메도우 스테이지',
      },
      visualPrompt: 'Act01WoolMeadowStage.tsx — 4-tier 1200x750 frosted glass slates, 5-beat surface-skim camera, 360 tour crossfade',
      koreanDialogue: '천연 양모 초원 위 4단 프로스트 글래스',
      translation: {
        vi: '4 tấm kính mờ 1200×750 trượt qua đồng cỏ cừu và crossfade sang tour 360°.',
        en: '4-tier 1200×750 frosted glass slates skimming over the wool meadow into 360° tour crossfade.',
        kr: '양모 초원 위를 스치는 4단 1200×750 프로스트 글래스와 360° 투어 크로스페이드.',
      },
      remotionPhysics: '5-beat surface-skim camera choreography + clamped interpolate()',
    },
    {
      cutNumber: 'CUT 05',
      frameRange: 'Frame 825 – 1125 (27.5s – 37.5s)',
      title: {
        vi: 'Act 02: Bedroom Sanctuary Showcase',
        en: 'Act 02: Bedroom Sanctuary Showcase',
        kr: 'Act 02: 베드룸 생츄어리 쇼케이스',
      },
      visualPrompt: 'Act02BedroomSanctuaryComposition.tsx — Luma mist bloom (#E3DFD5 -> #E5E3DF), Kyoto/Milan/Solace permutations, HUD callouts',
      koreanDialogue: '북유럽 미니멀리즘 침실 생츄어리',
      translation: {
        vi: 'Chuyển cảnh sương ấm sang phòng ngủ 3D Kyoto / Milan / Solace kèm HudCalloutLine & DustField.',
        en: 'Warm luma mist bloom into 3D Kyoto / Milan / Solace bedroom permutations with HUD callouts.',
        kr: '따뜻한 루마 미스트 전환과 함께 Kyoto/Milan/Solace 3D 침실 및 HUD 콜아웃을 선보입니다.',
      },
      remotionPhysics: 'SpotlightSweep + DustField + spring(damping: 26)',
    },
    {
      cutNumber: 'CUT 06',
      frameRange: 'Frame 1125 – 1425 (37.5s – 47.5s)',
      title: {
        vi: 'Act 03: 10-Layer Puffy Royal Anatomy',
        en: 'Act 03: 10-Layer Puffy Royal Anatomy',
        kr: 'Act 03: 10레이어 Puffy Royal 해부',
      },
      visualPrompt: 'Act03MattressAnatomyComposition.tsx — Exploded 10-layer inspection (14", 7.0/10 Targeted Support) + 3 H.264 clips',
      koreanDialogue: '10레이어 퍼피 로얄 정밀 해부',
      translation: {
        vi: 'Bóc tách 10 lớp nệm Puffy Royal 14", cận cảnh lò xo túi Contour-Adapt và thu gọn từ tính.',
        en: 'Exploded 10-layer Puffy Royal 14" inspection, Contour-Adapt coils close-up, and magnetic snap-back.',
        kr: '14" Puffy Royal 10레이어 분해, Contour-Adapt 포켓 코일 클로즈업 및 자석 복원.',
      },
      remotionPhysics: 'act3_manifest.json driven 3-clip deterministic H.264 sequence',
    },
    {
      cutNumber: 'CUT 07',
      frameRange: 'Frame 1425 – 1890 (47.5s – 63.0s)',
      title: {
        vi: 'Act 04: Interactive WebApp Outro & CTA',
        en: 'Act 04: Interactive WebApp Outro & CTA',
        kr: 'Act 04: 인터랙티브 웹앱 아웃트로 & CTA',
      },
      visualPrompt: 'Act04InteractiveWebappOutro.tsx — BlackRockStage pedestal + Cliff-to-Screen MacBookPro3DStage + CyberpunkMasterCtaButton',
      koreanDialogue: '365일 수면 체험과 평생 보증',
      translation: {
        vi: 'Cú máy Cliff-to-Screen 3 pha vào MacBookPro3DStage chạy Safari WebApp và nút CTA Neon.',
        en: '3-phase Cliff-to-Screen swoop into MacBookPro3DStage running live Safari WebApp & Neon CTA.',
        kr: 'Safari 웹앱을 구동하는 MacBookPro3DStage로 진입하는 3단계 카메라 스우프 및 네온 CTA.',
      },
      remotionPhysics: 'BlackRockStage + 200px off-axis kinetic type + Electric Neon Border Beam',
    },
  ],

  behindTheSeams: [
    {
      folder: 'weave_media',
      title: {
        vi: 'Thành Phần Video Act 01 – Act 04 (H.264 < 25 MiB)',
        en: 'Act 01 – Act 04 Component Clips (H.264 < 25 MiB)',
        kr: 'Act 01 – Act 04 컴포넌트 클립 (H.264 < 25 MiB)',
      },
      items: [
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act01_pipeline.mp4', label: 'act01_pipeline.mp4 (HyperFrames 16.5s)', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act02_shot02_modern_nordic_lux.mp4', label: 'act02_shot02_modern_nordic_lux.mp4', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act02_shot08_hero_classic_japandi_royal.mp4', label: 'act02_shot08_hero_classic_japandi_royal.mp4', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act03_clip01_core_explosion_bloom.mp4', label: 'act03_clip01_core_explosion_bloom.mp4', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act03_clip02_hero_coils_inspection.mp4', label: 'act03_clip02_hero_coils_inspection.mp4', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act03_clip03_magnetic_snap_back.mp4', label: 'act03_clip03_magnetic_snap_back.mp4', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/puffy/behind_the_seams/weave_media/act04_screen_tactile_rebound_demo.mp4', label: 'act04_screen_tactile_rebound_demo.mp4', type: 'video' },
      ],
    },
    {
      folder: 'qa_sheets',
      title: {
        vi: 'Ảnh Kiểm Định QA 3D Dock & Alpha Overlay (<= 1200px)',
        en: '3D Dock & Alpha Overlay QA Sheets (<= 1200px)',
        kr: '3D 독 & 알파 오버레이 QA 시트 (<= 1200px)',
      },
      items: [
        { src: '/assets/puffy/behind_the_seams/qa_sheets/test_dock_01_bare_mattress_no_runner.png', label: 'QA 01 — Bare Mattress (No Runner)', type: 'image' },
        { src: '/assets/puffy/behind_the_seams/qa_sheets/test_dock_02_standard_runner_2pillows.png', label: 'QA 02 — Standard Runner + 2 Pillows', type: 'image' },
        { src: '/assets/puffy/behind_the_seams/qa_sheets/test_dock_03_luxury_4pillows.png', label: 'QA 03 — Luxury 4 Pillows', type: 'image' },
        { src: '/assets/puffy/behind_the_seams/qa_sheets/test_dock_04_ui_hud_expanded.png', label: 'QA 04 — UI HUD Expanded', type: 'image' },
        { src: '/assets/puffy/behind_the_seams/qa_sheets/test_dock_runner_OFF.png', label: 'QA 05 — Bed Runner OFF State', type: 'image' },
        { src: '/assets/puffy/behind_the_seams/qa_sheets/test_dock_runner_ON_default.png', label: 'QA 06 — Bed Runner ON Default', type: 'image' },
        { src: '/assets/puffy/behind_the_seams/qa_sheets/audit_frame_first_1920x300.png', label: 'QA 07 — Daisy Foreground First Frame', type: 'image' },
        { src: '/assets/puffy/behind_the_seams/qa_sheets/audit_frame_last_1920x300.png', label: 'QA 08 — Daisy Foreground Last Frame', type: 'image' },
      ],
    },
  ],

  productionBlueprint: {
    sectionTitle: {
      vi: 'BẢN THIẾT KẾ SẢN XUẤT PUFFY® (7 KEYFRAME PLATES)',
      en: 'PUFFY® PRODUCTION BLUEPRINT (7 KEYFRAME PLATES)',
      kr: 'PUFFY® 프로덕션 블루프린트 (7 키프레임 플레이트)',
    },
    subtitle: {
      vi: 'Tài liệu đối chiếu 4 Act từ HyperFrames kinetic đến Three.js Bedroom, 10-Layer Royal Anatomy và MacBook 3D Outro.',
      en: '4-Act reference spanning HyperFrames kinetic pipeline, Three.js Bedroom Sanctuary, 10-Layer Royal Anatomy, and MacBook 3D Outro.',
      kr: 'HyperFrames 키네틱부터 Three.js 침실, 10레이어 로얄 해부, MacBook 3D 아웃트로까지 4막 통합 레퍼런스.',
    },
    pdfLabel: {
      vi: 'TẢI STORYBOARD PDF CHÍNH THỨC',
      en: 'DOWNLOAD OFFICIAL STORYBOARD PDF',
      kr: '공식 스토리보드 PDF 다운로드',
    },
    scenes: [
      {
        id: '01',
        tabLabel: 'ACT 01A-1',
        phaseTag: { vi: 'ACT 01A // HOOK', en: 'ACT 01A // HOOK', kr: 'ACT 01A // 훅' },
        title: { vi: 'Slam Typography & Cyber Trigger', en: 'Slam Typography & Cyber Trigger', kr: '슬램 타이포 & 사이버 트리거' },
        timecode: '000 – 090 (3.0s @ 30fps)',
        plateImageUrl: '/storyboard/puffy/plate_01_act01_slam_hook.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'HYPERFRAMES / GSAP',
        voiceover: {
          vn: 'Khởi động động cơ sáng tạo Puffy® — Chuẩn hóa 100% hình học nệm.',
          en: 'Initiating Puffy® Creative Engine — 100% Mattress Geometry Locked.',
          kr: 'Puffy® 크리에이티브 엔진 가동 — 100% 매트리스 지오메트리 고정.',
        },
        visualActing: {
          vi: 'Chữ động 160px Slam Typography giáng xuống khung hình cùng xung Cyber Trigger.',
          en: '160px Slam Typography impacts center stage paired with Cyber Trigger telemetry.',
          kr: '160px 슬램 타이포그래피가 사이버 트리거 텔레메트리와 함께 화면을 장악합니다.',
        },
        motionSpecs: {
          vi: 'GSAP paused:true deterministic timeline -> OffthreadVideo @ 30fps',
          en: 'GSAP paused:true deterministic timeline -> OffthreadVideo @ 30fps',
          kr: 'GSAP paused:true 결정론적 타임라인 -> OffthreadVideo @ 30fps',
        },
        audioSfxCue: {
          vi: 'Vocal_01_Hook + sub_bass_slam.wav transient impact.',
          en: 'Vocal_01_Hook + sub_bass_slam.wav transient impact.',
          kr: 'Vocal_01_Hook + sub_bass_slam.wav 임팩트.',
        },
      },
      {
        id: '02',
        tabLabel: 'ACT 01A-2',
        phaseTag: { vi: 'ACT 01A // PIPELINE', en: 'ACT 01A // PIPELINE', kr: 'ACT 01A // 파이프라인' },
        title: { vi: 'Node Pipeline Graph & 200 OK', en: 'Node Pipeline Graph & 200 OK', kr: '노드 파이프라인 그래프 & 200 OK' },
        timecode: '090 – 290 (6.67s @ 30fps)',
        plateImageUrl: '/storyboard/puffy/plate_02_act01_pipeline_flow.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'HYPERFRAMES / SVG',
        voiceover: {
          vn: 'Master Repo điều phối đồng bộ nhánh Cloud & Royal qua cổng 200 OK.',
          en: 'Master Repo orchestrates Cloud & Royal tracks through the 200 OK gate.',
          kr: '마스터 저장소가 Cloud 및 Royal 트랙을 200 OK 게이트로 조율합니다.',
        },
        visualActing: {
          vi: 'Sơ đồ Node Pipeline Graph quét tia laser SVG Bezier qua các thẻ Cloud và Royal.',
          en: 'Node Pipeline Graph sweeps SVG Bezier laser pulses across Cloud and Royal tracks.',
          kr: '노드 파이프라인 그래프가 Cloud 및 Royal 트랙 위로 SVG 베지어 레이저를 스윕합니다.',
        },
        motionSpecs: {
          vi: 'SVG Bezier stroke-dashoffset sweep + HUD telemetry counters',
          en: 'SVG Bezier stroke-dashoffset sweep + HUD telemetry counters',
          kr: 'SVG 베지어 stroke-dashoffset 스윕 + HUD 카운터',
        },
        audioSfxCue: {
          vi: 'master_bgm_track.mp3 rhythmic synth + data chirp.',
          en: 'master_bgm_track.mp3 rhythmic synth + data chirp.',
          kr: 'master_bgm_track.mp3 리드믹 신스 + 데이터 첩.',
        },
      },
      {
        id: '03',
        tabLabel: 'ACT 01A-3',
        phaseTag: { vi: 'ACT 01A // GATE', en: 'ACT 01A // GATE', kr: 'ACT 01A // 게이트' },
        title: { vi: 'Lux +50.2cm Anomaly & Macro Dive', en: 'Lux +50.2cm Anomaly & Macro Dive', kr: 'Lux +50.2cm 이상 감지 & 다이브' },
        timecode: '290 – 495 (6.83s @ 30fps)',
        plateImageUrl: '/storyboard/puffy/plate_03_act01_lux_anomaly.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'HYPERFRAMES / AUDIT',
        voiceover: {
          vn: 'Phát hiện sai lệch bóng đổ +50.2cm, khóa Decision Gate và chuyển cảnh.',
          en: 'Decoupled +50.2cm shadow anomaly detected; Decision Gate locks and dives.',
          kr: '+50.2cm 그림자 이상을 감지하고 결정 게이트를 잠근 뒤 딥 다이브합니다.',
        },
        visualActing: {
          vi: 'Cảnh báo đỏ kiểm tra bóng đổ nệm Lux trước khi lao sâu vào nền tối #0B0D11.',
          en: 'Diagnostic highlight on Lux shadow anomaly before macro dive into #0B0D11 void.',
          kr: '#0B0D11 다크 보이드로 매크로 다이브하기 전 Lux 그림자 이상 진단 하이라이트.',
        },
        motionSpecs: {
          vi: 'Decision Gate flash + exponential scale dive to #0B0D11',
          en: 'Decision Gate flash + exponential scale dive to #0B0D11',
          kr: '결정 게이트 플래시 + #0B0D11 지수 스케일 다이브',
        },
        audioSfxCue: {
          vi: 'Vocal_02_Anomaly + sub-bass riser.',
          en: 'Vocal_02_Anomaly + sub-bass riser.',
          kr: 'Vocal_02_Anomaly + 서브 베이스 라이저.',
        },
      },
      {
        id: '04',
        tabLabel: 'ACT 01B',
        phaseTag: { vi: 'ACT 01B // MEADOW', en: 'ACT 01B // MEADOW', kr: 'ACT 01B // 초원' },
        title: { vi: '4-Tier Wool Meadow Stage', en: '4-Tier Wool Meadow Stage', kr: '4단 울 메도우 스테이지' },
        timecode: '495 – 825 (11.0s @ 30fps)',
        plateImageUrl: '/storyboard/puffy/plate_04_act01_wool_meadow.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'REMOTION / PARALLAX',
        voiceover: {
          vn: '4 tầng kính mờ lướt trên đồng cỏ cừu len tự nhiên và chuyển tour 360°.',
          en: '4 frosted glass tiers skim across the natural wool meadow into a 360° tour.',
          kr: '4단 프로스트 글래스가 천연 양모 초원을 스치며 360° 투어로 이어집니다.',
        },
        visualActing: {
          vi: '4 thẻ kính mờ 1200×750 xếp lớp Z-depth cùng đàn cừu và sương bình minh.',
          en: '4 frosted glass 1200×750 slates layered in Z-depth over sheep flock and dawn mist.',
          kr: '양 떼와 새벽 안개 위에 Z-심도로 배치된 4단 1200×750 프로스트 글래스 슬레이트.',
        },
        motionSpecs: {
          vi: '5-beat surface-skim camera choreography + magnetic snap',
          en: '5-beat surface-skim camera choreography + magnetic snap',
          kr: '5비트 서피스 스킴 카메라 코레오그래피 + 마그네틱 스냅',
        },
        audioSfxCue: {
          vi: 'Atmospheric breeze pad + glass whoosh.',
          en: 'Atmospheric breeze pad + glass whoosh.',
          kr: '대기 브리즈 패드 + 글래스 우시.',
        },
      },
      {
        id: '05',
        tabLabel: 'ACT 02',
        phaseTag: { vi: 'ACT 02 // SANCTUARY', en: 'ACT 02 // SANCTUARY', kr: 'ACT 02 // 생츄어리' },
        title: { vi: '3D Bedroom Sanctuary Showcase', en: '3D Bedroom Sanctuary Showcase', kr: '3D 베드룸 생츄어리 쇼케이스' },
        timecode: '825 – 1125 (10.0s @ 30fps)',
        plateImageUrl: '/storyboard/puffy/plate_05_act02_bedroom_sanctuary.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'THREE.JS / HEADLESS',
        voiceover: {
          vn: 'Không gian phòng ngủ Kyoto, Milan & Solace với chứng nhận Best Cooling 2026.',
          en: 'Kyoto, Milan & Solace bedroom sanctuaries crowned Best Cooling Mattress 2026.',
          kr: 'Best Cooling Mattress 2026을 수상한 Kyoto, Milan & Solace 침실 생츄어리.',
        },
        visualActing: {
          vi: 'Quỹ đạo camera mượt qua các biến thể phòng ngủ 3D kèm HudCalloutLine & hạt bụi sáng.',
          en: 'Smooth spline camera glides across 3D bedroom permutations with HudCalloutLine & DustField.',
          kr: 'HudCalloutLine 및 DustField와 함께 3D 침실 변형을 가로지르는 부드러운 스플라인 카메라.',
        },
        motionSpecs: {
          vi: 'BEDROOM_SPLINE flight + SpotlightSweep + clamped luma mist',
          en: 'BEDROOM_SPLINE flight + SpotlightSweep + clamped luma mist',
          kr: 'BEDROOM_SPLINE 비행 + SpotlightSweep + 클램핑 루마 미스트',
        },
        audioSfxCue: {
          vi: 'Warm ambient chord swell + soft chime.',
          en: 'Warm ambient chord swell + soft chime.',
          kr: '따뜻한 앰비언트 코드 스웰 + 소프트 차임.',
        },
      },
      {
        id: '06',
        tabLabel: 'ACT 03',
        phaseTag: { vi: 'ACT 03 // ANATOMY', en: 'ACT 03 // ANATOMY', kr: 'ACT 03 // 해부' },
        title: { vi: '10-Layer Puffy Royal Anatomy', en: '10-Layer Puffy Royal Anatomy', kr: '10레이어 Puffy Royal 해부' },
        timecode: '1125 – 1425 (10.0s @ 30fps)',
        plateImageUrl: '/storyboard/puffy/plate_06_act03_mattress_anatomy.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'THREE.JS / LAB',
        voiceover: {
          vn: 'Giải phẫu 10 lớp Puffy Royal 14" — Tản nhiệt gấp 10 lần & nâng đỡ 5 vùng.',
          en: '10-Layer Puffy Royal 14" anatomy — 10x heat dissipation & 5-zone targeted support.',
          kr: '14" Puffy Royal 10레이어 해부 — 10배 열 발산 & 5존 타겟 서포트.',
        },
        visualActing: {
          vi: 'Nệm Puffy Royal bung 10 lớp trong không gian tối, zoom cận lò xo túi rồi thu gọn từ tính.',
          en: 'Puffy Royal explodes into 10 layers in dark-void lab, inspects pocket coils, then snaps back.',
          kr: '다크 보이드 랩에서 10개 레이어로 분해된 뒤 포켓 코일을 비추고 자석처럼 복원됩니다.',
        },
        motionSpecs: {
          vi: '3-clip sequence (Explosion Bloom -> Coils -> Magnetic Snap)',
          en: '3-clip sequence (Explosion Bloom -> Coils -> Magnetic Snap)',
          kr: '3클립 시퀀스 (폭발 블룸 -> 코일 -> 마그네틱 스냅)',
        },
        audioSfxCue: {
          vi: 'Vocal_03_Snap + magnetic lock SFX.',
          en: 'Vocal_03_Snap + magnetic lock SFX.',
          kr: 'Vocal_03_Snap + 마그네틱 락 효과음.',
        },
      },
      {
        id: '07',
        tabLabel: 'ACT 04',
        phaseTag: { vi: 'ACT 04 // OUTRO', en: 'ACT 04 // OUTRO', kr: 'ACT 04 // 아웃트로' },
        title: { vi: 'BlackRockStage & MacBook 3D Outro', en: 'BlackRockStage & MacBook 3D Outro', kr: 'BlackRockStage & MacBook 3D 아웃트로' },
        timecode: '1425 – 1890 (15.5s @ 30fps)',
        plateImageUrl: '/storyboard/puffy/plate_07_act04_webapp_outro.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'R3F / REMOTION',
        voiceover: {
          vn: 'Ngủ như đang bồng bềnh trên mây — Dùng thử 365 đêm & bảo hành trọn đời.',
          en: 'Sleep Like You’re Floating on a Cloud — 365-night sleep trial & lifetime warranty.',
          kr: '구름 위에 떠 있는 듯한 수면 — 365일 체험 및 평생 보증.',
        },
        visualActing: {
          vi: 'Cú máy Cliff-to-Screen 3 pha đáp xuống MacBookPro3DStage cùng nút CTA Neon rực sáng.',
          en: '3-phase Cliff-to-Screen camera lands on MacBookPro3DStage with Electric Neon CTA.',
          kr: '3단계 Cliff-to-Screen 카메라가 일렉트릭 네온 CTA가 빛나는 MacBookPro3DStage에 안착합니다.',
        },
        motionSpecs: {
          vi: 'Cliff-to-Screen 3-phase swoop + 200px off-axis kinetic type',
          en: 'Cliff-to-Screen 3-phase swoop + 200px off-axis kinetic type',
          kr: 'Cliff-to-Screen 3단계 스우프 + 200px 오프액시스 키네틱 타이포',
        },
        audioSfxCue: {
          vi: 'Vocal_04_Outro + warm linen resolve chord.',
          en: 'Vocal_04_Outro + warm linen resolve chord.',
          kr: 'Vocal_04_Outro + 따뜻한 리졸브 코드.',
        },
      },
    ],
  },

  // ─── BLOCK 7: LEGO COMPONENT FOUNDRY ───
  components: [
    {
      name: 'Act01MasterComposition.tsx',
      category: 'Kinetic UI',
      role: {
        vi: 'Kết nối clip HyperFrames act01_pipeline.mp4 với sân khấu 4-Tier Wool Meadow Stage.',
        en: 'Bridges HyperFrames act01_pipeline.mp4 with the 4-Tier Wool Meadow Stage.',
        kr: 'HyperFrames act01_pipeline.mp4와 4단 울 메도우 스테이지를 연결합니다.',
      },
      techStack: 'HyperFrames + Remotion',
    },
    {
      name: 'Act02BedroomSanctuaryComposition.tsx',
      category: '3D Mesh',
      role: {
        vi: 'Trình diễn 8 biến thể phòng ngủ 3D Three.js với luma mist bloom, SpotlightSweep và DustField.',
        en: 'Orchestrates 8 Three.js bedroom permutations with luma mist bloom, SpotlightSweep, and DustField.',
        kr: '루마 미스트 블룸, SpotlightSweep, DustField와 함께 8종 Three.js 침실 변형을 연출합니다.',
      },
      techStack: 'Three.js + Remotion',
    },
    {
      name: 'Act03MattressAnatomyComposition.tsx',
      category: 'HUD',
      role: {
        vi: 'Giải phẫu 10 lớp Puffy Royal 14" theo act3_manifest.json và 3 clip H.264 xác định.',
        en: 'Drives 10-layer Puffy Royal 14" anatomy from act3_manifest.json and 3 deterministic H.264 clips.',
        kr: 'act3_manifest.json 및 3개 H.264 클립 기반으로 10레이어 Puffy Royal 14" 해부를 구동합니다.',
      },
      techStack: 'Three.js Lab + JSON Manifest',
    },
    {
      name: 'BlackRockStage.tsx',
      category: '3D Mesh',
      role: {
        vi: 'Bệ đá 3D và sân khấu MacBookPro3DStage cho cú máy Cliff-to-Screen tại Act 04.',
        en: '3D volcanic pedestal and MacBookPro3DStage hosting the live Safari WebApp in Act 04.',
        kr: 'Act 04에서 실시간 Safari 웹앱을 구동하는 3D 화산암 페데스탈 및 MacBookPro3DStage.',
      },
      techStack: 'React Three Fiber + Remotion',
    },
    {
      name: 'Audio Gatekeeper & R2 Pipeline',
      category: 'Audio/Adapter',
      role: {
        vi: 'Kiểm định AAC 48kHz (-0.0 dB peak) và phân phối master 46.6 MiB qua Cloudflare R2.',
        en: 'Verifies AAC 48kHz (-0.0 dB peak) audio and delivers the 46.6 MiB master via Cloudflare R2.',
        kr: 'AAC 48kHz (-0.0 dB 피크) 오디오를 검증하고 Cloudflare R2로 46.6 MiB 마스터를 전송합니다.',
      },
      techStack: 'FFmpeg + Wrangler R2',
    },
  ],

  // ─── BLOCK 8: BUSINESS COMPARISON MATRIX ───
  comparison: [
    {
      criteria: {
        vi: 'Bảo toàn 100% sản phẩm (Zero Product Drift)',
        en: '100% Product Fidelity (Zero Product Drift)',
        kr: '100% 제품 정합성 (Zero Product Drift)',
      },
      traditionalAe: 'Render AI tạo sinh dễ biến dạng đường chần bông và logo nệm',
      videoAsCode: 'Central Asset Vault khóa cứng mesh/cutout; AI chỉ dựng hậu cảnh',
    },
    {
      criteria: {
        vi: 'Đồng bộ 2D Kinetic + 3D WebGL',
        en: '2D Kinetic + 3D WebGL Determinism',
        kr: '2D 키네틱 + 3D WebGL 결정론적 동기화',
      },
      traditionalAe: 'Render WebM VFR bị giật seek và lệch frame khi ghép thủ công',
      videoAsCode: 'HyperFrames GSAP paused:true + H.264 (-g 15) + clamped interpolate()',
    },
    {
      criteria: {
        vi: 'Phân phối Master Video 46.6 MiB',
        en: '46.6 MiB Master Delivery & Brand QA',
        kr: '46.6 MiB 마스터 배포 & 브랜드 QA',
      },
      traditionalAe: 'Nén giảm bitrate để vượt giới hạn 25 MiB của hosting tĩnh',
      videoAsCode: 'Cloudflare R2 CDN HTTP 200 OK + Zod brand_tokens.json validation',
    },
  ],

  // ─── BLOCK 9: DELIVERABLES HUB ───
  downloads: {
    storyboardPdf: '/downloads/puffy/puffy_Storyboard_Master.pdf',
    assetsZip: '/downloads/puffy/puffy_assets_bundle.zip',
    mp4Master: PUFFY_R2_MASTER_URL,
    aeTrapConfig: {
      title: {
        vi: 'CẢNH BÁO: DỰNG LẠI 4 ACT KÉP TRONG AFTER EFFECTS',
        en: 'WARNING: MANUAL 4-ACT DUAL-ENGINE REBUILD IN AE',
        kr: '주의: AE에서 4막 듀얼 엔진 타임라인 수동 재구성 경고',
      },
      bodyText: {
        vi: 'Đồng bộ thủ công 1,890 frames @ 30fps giữa HyperFrames kinetic, 8 cảnh phòng ngủ 3D và 10 lớp giải phẫu nệm rất dễ gây lệch timing và sai token màu.',
        en: 'Manually syncing 1,890 frames @ 30fps across HyperFrames kinetics, 8 3D bedrooms, and 10-layer mattress anatomy risks timing drift and brand-token violations.',
        kr: '1,890프레임 @ 30fps의 HyperFrames 키네틱, 8종 3D 침실, 10레이어 해부를 AE에서 수동 동기화하면 타이밍 오차 및 브랜드 토큰 위반이 발생하기 쉽습니다.',
      },
      hireUrl: 'mailto:hello@autovideoengine.dev?subject=Puffy%20Pipeline%20Inquiry',
    },
  },

  // ─── BLOCK 10: CLI REPRODUCTION SNIPPET ───
  cliCommand:
    'npm run onboard:project -- "/Users/macbookpro/PROJECTS/puffy-ai-creative-engine" "puffy" && npm run build:pdf:project -- puffy',
};
