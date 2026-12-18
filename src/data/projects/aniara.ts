// src/data/projects/aniara.ts
import { ProjectComprehensive } from '../types';

const ANIARA_R2_MASTER_URL =
  'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/aniara_film_90s.mp4';

export const ANIARA_PROJECT_DATA: ProjectComprehensive = {
  // ─── BLOCK 1: HERO IDENTITY ───
  id: 'aniara',
  createdAt: '2026-12-13',
  brandLogo: {
    src: '/characters/Aniara/grit_clay_mantis.png',
    alt: 'ANIARA',
    wordmark: 'ANIARA',
    roundedIcon: true,
  },
  lobbyClips: [
    {
      id: 'aniara-s01',
      title: 'ANIARA — S01 Clay Mantis',
      tag: '01 // ANIARA • S01',
      videoUrl: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s01_clay_mantis.mp4',
      posterUrl: '/storyboard/aniara/s01_greenhouse_mantis.png',
    },
    {
      id: 'aniara-s04a2',
      title: 'ANIARA — S04A2 Dandelion',
      tag: '02 // ANIARA • S04A2',
      videoUrl: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s04a2_loam_dandelion.mp4',
      posterUrl: '/storyboard/aniara/s04a_dandelion_pickup.png',
    },
    {
      id: 'aniara-s05a',
      title: 'ANIARA — S05A Wire Cyber',
      tag: '03 // ANIARA • S05A',
      videoUrl: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05a_wire_cyber.mp4',
      posterUrl: '/storyboard/aniara/s05a_cera_wire_composite.png',
    },
  ],
  title: 'ANIARA — 90s Claymation & 3D Orbital Short',
  client: 'ANIARA // AI FILM & 3D ORBITAL',
  categoryBadge: '90S CLAYMATION & 3D ORBITAL SHORT',
  themeColor: '#60A5FA',
  aspectRatio: '16:9',
  tagline: {
    vi: 'Tiền kỳ Three.js Depth & Camera → Figma Weave V2V/I2V → Hậu kỳ Remotion 24fps (102.45s Monochrome)',
    en: 'Three.js Preprod & Depth → Figma Weave V2V/I2V → Remotion 24fps Postprod (102.45s Monochrome)',
    kr: 'Three.js 프리프로덕션 → Figma Weave V2V/I2V → Remotion 24fps 흑백 포스트프로덕션 (102.45초)',
  },
  heroSummary: {
    vi: 'Phim ngắn thử nghiệm 102.45s (2,459 frames @ 24fps) kết hợp nhịp stop-motion claymation 12fps và chuyển động quỹ đạo 24fps mượt mà, chuẩn màu B&W (grayscale 1.0, contrast 1.04) và âm thanh AAC đồng bộ tuyệt đối.',
    en: 'An experimental 102.45s (2,459 frames @ 24fps) monochrome short film blending tactile 12fps claymation cadence with smooth 24fps orbital motion, calibrated B&W grading (grayscale 1.0, contrast 1.04), and frame-synced AAC audio.',
    kr: '촉각적인 12fps 클레이메이션 리듬과 부드러운 24fps 궤도 모션을 결합한 102.45초(2,459 프레임 @ 24fps) 모노크롬 단편 영화.',
  },

  // ─── BLOCK 2: VIDEO ENGINE & TELEMETRY ───
  video: {
    type: 'mp4-direct',
    mp4Url: ANIARA_R2_MASTER_URL,
    durationInFrames: 2459,
    fps: 24,
  },
  telemetry: {
    fps: 24,
    totalFrames: 2459,
    renderTime: '102.45s MASTER',
    resolution: '1920 × 1080 (16:9)',
    audioSpec: 'AAC 48kHz • 0.0 dB Peak',
    linesOfCode: 1640,
  },

  // ─── BLOCK 3: STRATEGIC PILLARS ───
  strategicPillars: [
    {
      id: '01',
      category: {
        vi: 'TIỀN KỲ THREE.JS',
        en: 'THREE.JS PREPROD & DEPTH',
        kr: 'Three.js 프리프로덕션',
      },
      title: {
        vi: 'Dàn Cảnh 3D & Bản Đồ Chiều Sâu',
        en: 'Deterministic 3D Blocking & Depth Maps',
        kr: '3D 카메라 블로킹 & 뎁스 맵',
      },
      description: {
        vi: 'Xuất trực tiếp chuỗi RGBA và Depth Map từ Three.js cho các cảnh S01, S02, S03a, S03b để khóa phối cảnh ống kính và bố cục trước khi đưa vào AI.',
        en: 'Exported RGBA camera passes and depth maps directly from Three.js for S01, S02, S03a, and S03b to lock perspective and framing before generative passes.',
        kr: 'S01~S03b 샷의 카메라 구도와 심도를 고정하기 위해 Three.js에서 RGBA 및 뎁스 패스를 직접 추출했습니다.',
      },
      checkpoints: {
        vi: [
          'Khóa trục quỹ đạo & phối cảnh 16:9 (1920×1080)',
          '4 clip preprod depth & RGBA kiểm chứng hình học',
          'Không sai lệch tỷ lệ giữa các góc máy',
        ],
        en: [
          '16:9 (1920×1080) lens & orbital axis locked',
          '4 preprod depth & RGBA passes verified',
          'Zero perspective drift across cuts',
        ],
        kr: [
          '16:9 (1920×1080) 렌즈 및 궤도 축 고정',
          '4종의 프리프로덕션 뎁스/RGBA 패스 검증',
          '컷 간 원근 왜곡 제로',
        ],
      },
    },
    {
      id: '02',
      category: {
        vi: 'CHUYỂN ĐỘNG WEAVE',
        en: 'FIGMA WEAVE V2V / I2V',
        kr: 'Figma Weave 모션 생성',
      },
      title: {
        vi: 'Claymation 12fps & Pullback 24fps',
        en: 'Dual-Cadence 12fps Clay & 24fps Pullback',
        kr: '12fps 클레이 & 24fps 궤도 풀백',
      },
      description: {
        vi: 'Kết hợp nhịp claymation 12fps đặc trưng ở các cảnh cận (S01–S03, S05–S06) với Weave V2V/I2V 24fps mượt mà ở các cú máy vĩ mô S04, S06c, S07, S09.',
        en: 'Blends tactile 12fps claymation cadence in close-up scenes (S01–S03, S05–S06) with fluid 24fps Weave V2V/I2V camera pullbacks in S04, S06c, S07, and S09.',
        kr: '근접 씬의 12fps 스톱모션 감성과 S04, S06c, S07, S09의 유려한 24fps Weave V2V/I2V 풀백을 결합했습니다.',
      },
      checkpoints: {
        vi: [
          '0 frozen frames được kiểm chứng trên S07 (121f) & S08 (120f)',
          'Cắt bỏ đuôi đứng hình ở S09 tại mốc 4.75s',
          'Chuyển cảnh crossfade 0.4s – 0.8s mượt mà',
        ],
        en: [
          '0 frozen frames probed on S07 (121f) & S08 (120f)',
          'S09 trimmed cleanly at 4.75s before frozen tail',
          'Calibrated 0.4s–0.8s crossfade handoffs',
        ],
        kr: [
          'S07(121f) 및 S08(120f) 정지 프레임 제로 검증',
          'S09 4.75초 지점 정지 테일 클린 컷오프',
          '0.4s~0.8s 크로스페이드 컷 전환',
        ],
      },
    },
    {
      id: '03',
      category: {
        vi: 'HẬU KỲ REMOTION',
        en: 'REMOTION COMPOSITING & QA',
        kr: 'Remotion 합성 및 QA',
      },
      title: {
        vi: 'Monochrome Grade & Screen Trails',
        en: 'Monochrome Grade, Vignette & Screen Trails',
        kr: '흑백 그레이딩 & 스크린 트레일',
      },
      description: {
        vi: 'Remotion hợp nhất toàn bộ 10 cảnh theo timeline chính xác đến từng giây, phủ lớp vignette xuyên tâm, ánh sáng barycenter và dải sáng S09 hội tụ lúc 100.95s.',
        en: 'Remotion masters all 10 shots on a deterministic timeline, applying B&W grading (grayscale 1.0, contrast 1.04), radial vignette, barycenter glow, and screen-blended S09 light trails.',
        kr: 'Remotion이 10개 샷을 통합하며 흑백 그레이딩(grayscale 1.0, contrast 1.04), 비네팅 및 S09 빛 궤적을 합성합니다.',
      },
      checkpoints: {
        vi: [
          'B&W grade đồng nhất (grayscale 1.0, contrast 1.04)',
          'Audio Gatekeeper pass: AAC 0.0 dB peak',
          'QA strips kiểm tra độ tương phản & lật khung hình',
        ],
        en: [
          'Uniform B&W grade (grayscale 1.0, contrast 1.04)',
          'Audio Gatekeeper verified: AAC 0.0 dB peak',
          'QA consistency & flip strips included',
        ],
        kr: [
          '일관된 흑백 톤(grayscale 1.0, contrast 1.04)',
          'Audio Gatekeeper 통과: AAC 0.0 dB',
          'QA 일관성 및 플립 스트립 포함',
        ],
      },
    },
  ],

  // ─── BLOCK 4: CANONICAL CHARACTER CAST & TECHNICAL SVG DIAGRAMS ───
  characterCastRigs: [
    {
      id: 'grit-clay-mantis',
      name: {
        vi: 'Grit — Bọ Ngựa Đất Sét (Act 1)',
        en: 'Grit — Clay Mantis (Act 1)',
        kr: 'Grit — 클레이 사마귀 (Act 1)',
      },
      roleTag: {
        vi: 'ACT 1 // SINH VẬT NHÀ KÍNH',
        en: 'ACT 1 // GREENHOUSE MANTIS',
        kr: 'ACT 1 // 온실 사마귀',
      },
      fileName: 'grit_clay_mantis.png',
      fileSize: '270 KB',
      ratio: '788 × 737 PNG Plate',
      svgUrl: '/characters/Aniara/grit_clay_mantis.png',
      viewBox: '0 0 788 737',
      specs: {
        vi: {
          structure: 'Bọ ngựa nặn đất sét đơn sắc với khớp chân mảnh, râu dài và thân phân đốt.',
          metrics: 'Xuất hiện trong S01 (leo lên quả cầu đất sét) và S03b (Live-View HUD).',
          ratioBreakdown: 'Tỷ lệ ngang ~1.07:1 (788×737) tối ưu cho khung cận cảnh nhà kính.',
          groundContact: 'Bám trực tiếp trên bề mặt cong quả cầu đất sét trong S01/S03b.',
        },
        en: {
          structure: 'Monochrome clay-sculpted mantis with articulated limbs, antennae, and segmented thorax.',
          metrics: 'Featured in S01 (climbing the clay sphere) and S03b (Live-View HUD).',
          ratioBreakdown: '1.07:1 plate (788×737) framed for greenhouse macro close-ups.',
          groundContact: 'Anchored onto the top curvature of the clay sphere in S01/S03b.',
        },
        kr: {
          structure: '관절 다리, 더듬이, 마디진 흉부를 갖춘 모노크롬 클레이 사마귀.',
          metrics: 'S01(클레이 구체 등반) 및 S03b(라이브 뷰 HUD)에 등장.',
          ratioBreakdown: '온실 매크로 클로즈업에 최적화된 788×737 플레이트.',
          groundContact: 'S01/S03b 클레이 구체 상단 곡면에 접지.',
        },
      },
    },
    {
      id: 'argil-boy-camera',
      name: {
        vi: 'Argil — Cậu Bé & Máy Ảnh Đất Sét (Act 1)',
        en: 'Argil — Boy with Clay Camera (Act 1)',
        kr: 'Argil — 클레이 카메라 소년 (Act 1)',
      },
      roleTag: {
        vi: 'ACT 1 // NHÂN VẬT CHÍNH',
        en: 'ACT 1 // PROTAGONIST',
        kr: 'ACT 1 // 주인공 소년',
      },
      fileName: 'argil_boy_camera.png',
      fileSize: '262 KB',
      ratio: '554 × 902 PNG Plate',
      svgUrl: '/characters/Aniara/argil_boy_camera.png',
      viewBox: '0 0 554 902',
      specs: {
        vi: {
          structure: 'Cậu bé nặn đất sét cầm máy ảnh clay thủ công ở tư thế ngắm ngang (side aim).',
          metrics: 'Kích hoạt cú bấm máy tại 15.2085s trong S03a trước khi chuyển sang HUD S03b.',
          ratioBreakdown: 'Tỷ lệ dọc 554×902 giữ nguyên hình khối đầu–vai–ống kính.',
          groundContact: 'Đứng vững trên sàn nhà kính với trọng tâm dồn nhẹ về phía trước.',
        },
        en: {
          structure: 'Claymation boy holding a sculpted clay camera in side-aiming posture.',
          metrics: 'Triggers the shutter click at 15.2085s in S03a before cutting to S03b HUD.',
          ratioBreakdown: 'Vertical 554×902 plate locking head-shoulder-lens proportions.',
          groundContact: 'Grounded on the greenhouse floor with forward-leaning stance.',
        },
        kr: {
          structure: '수제 클레이 카메라를 들고 측면 조준 자세를 취한 클레이 소년.',
          metrics: 'S03a 15.2085초 셔터 클릭 후 S03b HUD로 전환.',
          ratioBreakdown: '머리-어깨-렌즈 비율을 고정하는 554×902 세로 플레이트.',
          groundContact: '온실 바닥에 전방 무게중심으로 안정적 접지.',
        },
      },
    },
    {
      id: 'loam-old-worker',
      name: {
        vi: 'Loam — Người Thợ Già (Act 1–2)',
        en: 'Loam — Old Worker (Act 1–2)',
        kr: 'Loam — 노인 작업자 (Act 1–2)',
      },
      roleTag: {
        vi: 'ACT 1–2 // NGƯỜI THỢ NHÀ KÍNH',
        en: 'ACT 1–2 // OLD WORKER',
        kr: 'ACT 1–2 // 노인 작업자',
      },
      fileName: 'loam_old_worker.png',
      fileSize: '234 KB',
      ratio: '500 × 638 PNG Plate',
      svgUrl: '/characters/Aniara/loam_old_worker.png',
      viewBox: '0 0 500 638',
      specs: {
        vi: {
          structure: 'Nhân vật người thợ lớn tuổi với dáng hơi khom, trang phục lao động đất sét thô.',
          metrics: 'Xuất hiện trong S03c (push-in) và chuỗi Act 2 (S04a/S04b) chăm sóc nhà kính.',
          ratioBreakdown: 'Tỷ lệ 500×638 (4:5) giữ chi tiết khuôn mặt và tư thế lao động.',
          groundContact: 'Tiếp đất bằng hai chân vững chắc trong không gian nhà kính.',
        },
        en: {
          structure: 'Elderly worker sculpted in raw monochrome clay with weathered workwear.',
          metrics: 'Featured in S03c push-in and Act 2 (S04a/S04b) greenhouse tending.',
          ratioBreakdown: '500×638 plate preserving facial sculpt and hunched posture.',
          groundContact: 'Planted stance across greenhouse floor tiles.',
        },
        kr: {
          structure: '거친 모노크롬 클레이 질감의 작업복을 입은 노인 작업자.',
          metrics: 'S03c 푸시인 및 Act 2(S04a/S04b) 온실 작업 씬에 등장.',
          ratioBreakdown: '얼굴 조형과 구부정한 자세를 유지하는 500×638 플레이트.',
          groundContact: '온실 바닥 타일 위에 양발 접지.',
        },
      },
    },
    {
      id: 'cera-human-android',
      name: {
        vi: 'Cera Human — Người Máy Cyberpunk (Act 3)',
        en: 'Cera Human — Cyberpunk Android (Act 3)',
        kr: 'Cera Human — 사이버펑크 안드로이드 (Act 3)',
      },
      roleTag: {
        vi: 'ACT 3 // ANDROID HUMAN SHELL',
        en: 'ACT 3 // ANDROID HUMAN SHELL',
        kr: 'ACT 3 // 안드로이드 휴먼 쉘',
      },
      fileName: 'cera_human_android.png',
      fileSize: '212 KB',
      ratio: '441 × 1141 PNG Plate',
      svgUrl: '/characters/Aniara/cera_human_android.png',
      viewBox: '0 0 441 1141',
      specs: {
        vi: {
          structure: 'Phiên bản vỏ người hoàn chỉnh của mẫu android Cera trong chuỗi S05a.',
          metrics: 'Đối chiếu trực tiếp cùng Cera Core trong trường đoạn 30.1s Act 3.',
          ratioBreakdown: 'Khung đứng toàn thân 441×1141 chuẩn tỷ lệ cơ thể.',
          groundContact: 'Đứng thẳng trục dọc với hai bàn chân song song.',
        },
        en: {
          structure: 'Full human-shell variant of the Cera cyberpunk android model for S05a.',
          metrics: 'Paired directly with Cera Core across the 30.1s Act 3 sequence.',
          ratioBreakdown: 'Full-body vertical 441×1141 orthographic front plate.',
          groundContact: 'Centered vertical axis with parallel foot contact.',
        },
        kr: {
          structure: 'S05a 시퀀스용 Cera 사이버펑크 안드로이드의 휴먼 쉘 버전.',
          metrics: '30.1초 Act 3 시퀀스에서 Cera Core와 직접 대응.',
          ratioBreakdown: '전신 수직 441×1141 정면 레퍼런스 플레이트.',
          groundContact: '양발 평행 수직 축 접지.',
        },
      },
    },
    {
      id: 'cera-core-android',
      name: {
        vi: 'Cera Core — Lõi Cơ Khí Android (Act 3)',
        en: 'Cera Core — Android Core Frame (Act 3)',
        kr: 'Cera Core — 안드로이드 코어 프레임 (Act 3)',
      },
      roleTag: {
        vi: 'ACT 3 // ANDROID CORE',
        en: 'ACT 3 // ANDROID CORE',
        kr: 'ACT 3 // 안드로이드 코어',
      },
      fileName: 'cera_core_android.png',
      fileSize: '265 KB',
      ratio: '441 × 1141 PNG Plate',
      svgUrl: '/characters/Aniara/cera_core_android.png',
      viewBox: '0 0 441 1141',
      specs: {
        vi: {
          structure: 'Khung lõi cơ khí lộ khớp và dây nối của Cera (Cera & Wire Composite).',
          metrics: 'Khớp tỷ lệ 1:1 với Cera Human (441×1141) để chuyển đổi mượt trong S05a.',
          ratioBreakdown: '441×1141 đồng bộ tuyệt đối về chiều cao và điểm neo khớp.',
          groundContact: 'Tọa độ tiếp đất trùng khớp hoàn toàn với Cera Human.',
        },
        en: {
          structure: 'Exposed mechanical core & articulated joint frame of Cera (S05a composite).',
          metrics: '1:1 pixel-matched to Cera Human (441×1141) for seamless S05a morphing.',
          ratioBreakdown: '441×1141 locking identical height and joint anchor points.',
          groundContact: 'Identical ground-plane registration with Cera Human.',
        },
        kr: {
          structure: 'Cera의 노출된 기계식 코어 및 관절 프레임 (S05a 컴포지트).',
          metrics: 'S05a 모핑을 위해 Cera Human(441×1141)과 1:1 픽셀 매칭.',
          ratioBreakdown: '동일한 신장 및 관절 앵커 포인트를 고정하는 441×1141 규격.',
          groundContact: 'Cera Human과 동일한 지면 접지 좌표.',
        },
      },
    },
    {
      id: 'wire-spider-bot',
      name: {
        vi: 'Wire — Bầy Nhện Cơ Khí Đất Sét (Act 3)',
        en: 'Wire — Clay Spider Bots (Act 3)',
        kr: 'Wire — 클레이 스파이더 봇 (Act 3)',
      },
      roleTag: {
        vi: 'ACT 3 // ROBOT NHỆN DÂY',
        en: 'ACT 3 // SPIDER BOTS',
        kr: 'ACT 3 // 스파이더 봇',
      },
      fileName: 'wire_spider_bot.png',
      fileSize: '420 KB',
      ratio: '938 × 706 PNG Plate',
      svgUrl: '/characters/Aniara/wire_spider_bot.png',
      viewBox: '0 0 938 706',
      specs: {
        vi: {
          structure: 'Robot nhện đất sét đa chân kết hợp dây kim loại mảnh ở tư thế bò (crawl).',
          metrics: 'Tương tác trực tiếp cùng Cera trong cảnh S05a (12fps claymation).',
          ratioBreakdown: 'Khung ngang 938×706 (4:3) bao quát sải chân nhện.',
          groundContact: 'Nhiều điểm tiếp đất phân bố đều theo các đầu chân.',
        },
        en: {
          structure: 'Multi-legged clay & wire spider bot in low crawling posture.',
          metrics: 'Interacts with Cera inside S05a (12fps claymation cadence).',
          ratioBreakdown: 'Landscape 938×706 (4:3) plate capturing full leg span.',
          groundContact: 'Multi-point radial contact across articulated wire legs.',
        },
        kr: {
          structure: '낮은 포복 자세의 다족 클레이 & 와이어 스파이더 봇.',
          metrics: 'S05a(12fps 클레이메이션)에서 Cera와 상호작용.',
          ratioBreakdown: '다리 스팬을 포괄하는 938×706(4:3) 가로 플레이트.',
          groundContact: '관절 와이어 다리 끝단의 다점 방사형 접지.',
        },
      },
    },
    {
      id: 'shale-mechanic',
      name: {
        vi: 'Shale — Thợ Máy Một Tay (Act 3)',
        en: 'Shale — One-Armed Mechanic (Act 3)',
        kr: 'Shale — 외팔 정비공 (Act 3)',
      },
      roleTag: {
        vi: 'ACT 3 // THỢ MÁY XƯỞNG',
        en: 'ACT 3 // ONE-ARMED MECHANIC',
        kr: 'ACT 3 // 외팔 정비공',
      },
      fileName: 'shale_mechanic.png',
      fileSize: '513 KB',
      ratio: '855 × 753 PNG Plate',
      svgUrl: '/characters/Aniara/shale_mechanic.png',
      viewBox: '0 0 855 753',
      specs: {
        vi: {
          structure: 'Người thợ máy một tay đứng bên bàn nguội (workbench) với dụng cụ cơ khí.',
          metrics: 'Nhân vật trung tâm của cảnh S05b tại xưởng lắp ráp.',
          ratioBreakdown: '855×753 (1.14:1) cân bằng giữa nhân vật và bàn thao tác.',
          groundContact: 'Đứng cạnh bàn nguội, giữ trục thân ổn định.',
        },
        en: {
          structure: 'One-armed clay mechanic positioned at the workshop workbench.',
          metrics: 'Core subject of S05b assembly hall sequence.',
          ratioBreakdown: '855×753 (1.14:1) plate balancing character and workbench.',
          groundContact: 'Anchored beside workbench with balanced stance.',
        },
        kr: {
          structure: '작업대 앞에 선 외팔 클레이 정비공.',
          metrics: 'S05b 조립실 시퀀스의 중심 인물.',
          ratioBreakdown: '인물과 작업대의 균형을 맞춘 855×753 플레이트.',
          groundContact: '작업대 옆 바닥에 안정적으로 접지.',
        },
      },
    },
    {
      id: 'slip-prosthetic-hand',
      name: {
        vi: 'Slip — Bàn Tay Giả Đất Sét (Act 3 & 6)',
        en: 'Slip — Articulated Clay Prosthetic Hand (Act 3 & 6)',
        kr: 'Slip — 관절 클레이 의수 (Act 3 & 6)',
      },
      roleTag: {
        vi: 'ACT 3 & 6 // BÀN TAY GIẢ',
        en: 'ACT 3 & 6 // PROSTHETIC HAND',
        kr: 'ACT 3 & 6 // 클레이 의수',
      },
      fileName: 'slip_prosthetic_hand.png',
      fileSize: '327 KB',
      ratio: '765 × 797 PNG Plate',
      svgUrl: '/characters/Aniara/slip_prosthetic_hand.png',
      viewBox: '0 0 765 797',
      specs: {
        vi: {
          structure: 'Bàn tay giả đất sét có khớp ngón linh hoạt ở tư thế chỉ trỏ (pointing).',
          metrics: 'Xuất hiện trong S05c (Act 3) và tái xuất hiện ở Act 6.',
          ratioBreakdown: 'Tỷ lệ gần vuông 765×797 làm nổi bật khớp ngón và cổ tay.',
          groundContact: 'Neo tại khớp cổ tay cơ khí.',
        },
        en: {
          structure: 'Articulated clay prosthetic hand with segmented finger joints in pointing pose.',
          metrics: 'Featured in S05c (Act 3) and reprised in Act 6.',
          ratioBreakdown: 'Near-square 765×797 plate highlighting finger & wrist articulation.',
          groundContact: 'Anchored at the mechanical wrist cuff.',
        },
        kr: {
          structure: '지시(pointing) 자세의 분절 손가락 관절을 갖춘 클레이 의수.',
          metrics: 'S05c(Act 3) 및 Act 6에 등장.',
          ratioBreakdown: '손가락과 손목 관절을 강조하는 765×797 정사각 비율 플레이트.',
          groundContact: '기계식 손목 커프에 고정.',
        },
      },
    },
    {
      id: 'basalt-piano-girl',
      name: {
        vi: 'Basalt — Cô Bé Chơi Đại Dương Cầm (Act 4)',
        en: 'Basalt — Girl Playing Clay Grand Piano (Act 4)',
        kr: 'Basalt — 클레이 그랜드 피아노 소녀 (Act 4)',
      },
      roleTag: {
        vi: 'ACT 4 // NGHỆ SĨ PIANO',
        en: 'ACT 4 // PIANO GIRL',
        kr: 'ACT 4 // 피아노 소녀',
      },
      fileName: 'basalt_piano_girl.png',
      fileSize: '687 KB',
      ratio: '917 × 782 PNG Plate',
      svgUrl: '/characters/Aniara/basalt_piano_girl.png',
      viewBox: '0 0 917 782',
      specs: {
        vi: {
          structure: 'Cô bé nặn đất sét ngồi chơi đại dương cầm đất sét trong đại sảnh.',
          metrics: 'Dẫn dắt cao trào âm nhạc S06a trước khi vỡ ly thủy tinh ở S06b.',
          ratioBreakdown: '917×782 (1.17:1) bao trọn nhân vật và phím đàn.',
          groundContact: 'Ngồi trên ghế đàn, chân đại dương cầm tiếp sàn đại sảnh.',
        },
        en: {
          structure: 'Claymation girl seated at a sculpted clay grand piano.',
          metrics: 'Drives the S06a musical climax leading into the S06b glass crash.',
          ratioBreakdown: '917×782 plate framing both performer and piano silhouette.',
          groundContact: 'Seated on bench with piano legs grounded on hall floor.',
        },
        kr: {
          structure: '조각된 클레이 그랜드 피아노 앞에 앉아 연주하는 소녀.',
          metrics: 'S06b 유리잔 충돌로 이어지는 S06a 음악적 클라이맥스 주도.',
          ratioBreakdown: '연주자와 피아노 실루엣을 함께 담는 917×782 플레이트.',
          groundContact: '벤치 착석 및 피아노 다리의 홀 바닥 접지.',
        },
      },
    },
    {
      id: 'strata-labor-hunched',
      name: {
        vi: 'Strata Labor — Tầng Lớp Lao Động (Act 4)',
        en: 'Strata Labor — BG_Strata_Labor (Act 4)',
        kr: 'Strata Labor — 노동 계층 (Act 4)',
      },
      roleTag: {
        vi: 'ACT 4 // BG_STRATA_LABOR',
        en: 'ACT 4 // BG_STRATA_LABOR',
        kr: 'ACT 4 // 노동 계층 배경 인물',
      },
      fileName: 'strata_labor_hunched.png',
      fileSize: '845 KB',
      ratio: '846 × 1275 PNG Plate',
      svgUrl: '/characters/Aniara/strata_labor_hunched.png',
      viewBox: '0 0 846 1275',
      specs: {
        vi: {
          structure: 'Nhân vật nền tầng lớp lao động dáng khom lưng đặc trưng trong S06a.',
          metrics: 'Tạo độ sâu phân tầng xã hội trong đại sảnh Act 4.',
          ratioBreakdown: 'Khung đứng 846×1275 (2:3) giữ rõ dáng khom và tỷ lệ.',
          groundContact: 'Hai chân tiếp đất nặng nề theo nhịp bước chậm.',
        },
        en: {
          structure: 'Hunched background labor-strata figure used in S06a.',
          metrics: 'Establishes social stratification depth inside Act 4 hall.',
          ratioBreakdown: 'Vertical 846×1275 (2:3) plate preserving hunched silhouette.',
          groundContact: 'Heavy-footed ground contact.',
        },
        kr: {
          structure: 'S06a에 사용된 구부정한 자세의 노동 계층 배경 인물.',
          metrics: 'Act 4 홀 내부의 사회적 계층 대비를 형성.',
          ratioBreakdown: '구부정한 실루엣을 유지하는 846×1275(2:3) 세로 플레이트.',
          groundContact: '무거운 보폭의 지면 접지.',
        },
      },
    },
    {
      id: 'strata-elite-man',
      name: {
        vi: 'Strata Elite (Nam) — Tầng Lớp Tinh Hoa (Act 4)',
        en: 'Strata Elite Man — BG_Strata_Elite (Act 4)',
        kr: 'Strata Elite (남성) — 엘리트 계층 (Act 4)',
      },
      roleTag: {
        vi: 'ACT 4 // BG_STRATA_ELITE',
        en: 'ACT 4 // BG_STRATA_ELITE',
        kr: 'ACT 4 // 엘리트 계층 (남)',
      },
      fileName: 'strata_elite_man.png',
      fileSize: '245 KB',
      ratio: '478 × 777 PNG Plate',
      svgUrl: '/characters/Aniara/strata_elite_man.png',
      viewBox: '0 0 478 777',
      specs: {
        vi: {
          structure: 'Nhân vật nam tầng lớp tinh hoa trong trạng thái hoảng loạn ở S06b.',
          metrics: 'Phản ứng trực tiếp với sự cố vỡ ly rượu vang trong Act 4.',
          ratioBreakdown: '478×777 (5:8) ghi lại biểu cảm và cử chỉ tay.',
          groundContact: 'Đứng trên sàn đại sảnh S06b.',
        },
        en: {
          structure: 'Elite-strata male figure in panic reaction pose for S06b.',
          metrics: 'Reacts to the wineglass shatter climax in Act 4.',
          ratioBreakdown: '478×777 vertical plate capturing panic gesture.',
          groundContact: 'Grounded on the S06b hall floor.',
        },
        kr: {
          structure: 'S06b 공황 반응 자세의 엘리트 계층 남성 인물.',
          metrics: 'Act 4 와인잔 파손 클라이맥스에 반응.',
          ratioBreakdown: '공황 제스처를 담은 478×777 세로 플레이트.',
          groundContact: 'S06b 홀 바닥 접지.',
        },
      },
    },
    {
      id: 'strata-elite-woman',
      name: {
        vi: 'Strata Elite (Nữ) — Tầng Lớp Tinh Hoa (Act 4)',
        en: 'Strata Elite Woman — BG_Strata_Elite (Act 4)',
        kr: 'Strata Elite (여성) — 엘리트 계층 (Act 4)',
      },
      roleTag: {
        vi: 'ACT 4 // BG_STRATA_ELITE',
        en: 'ACT 4 // BG_STRATA_ELITE',
        kr: 'ACT 4 // 엘리트 계층 (여)',
      },
      fileName: 'strata_elite_woman.png',
      fileSize: '250 KB',
      ratio: '560 × 758 PNG Plate',
      svgUrl: '/characters/Aniara/strata_elite_woman.png',
      viewBox: '0 0 560 758',
      specs: {
        vi: {
          structure: 'Nhân vật nữ tầng lớp tinh hoa trong trạng thái hoảng loạn ở S06b.',
          metrics: 'Hoàn thiện cặp nhân vật BG_Strata_Elite trong đại sảnh Act 4.',
          ratioBreakdown: '560×758 giữ nguyên tỷ lệ trang phục và chuyển động.',
          groundContact: 'Đứng trên sàn đại sảnh S06b.',
        },
        en: {
          structure: 'Elite-strata female figure in panic reaction pose for S06b.',
          metrics: 'Completes the BG_Strata_Elite pair in Act 4 hall.',
          ratioBreakdown: '560×758 plate preserving attire and reactive posture.',
          groundContact: 'Grounded on the S06b hall floor.',
        },
        kr: {
          structure: 'S06b 공황 반응 자세의 엘리트 계층 여성 인물.',
          metrics: 'Act 4 홀의 BG_Strata_Elite 페어 완성.',
          ratioBreakdown: '의상과 반응 자세를 유지하는 560×758 플레이트.',
          groundContact: 'S06b 홀 바닥 접지.',
        },
      },
    },
    {
      id: 'pipeline-arch',
      name: {
        vi: 'Sơ Đồ Kiến Trúc Pipeline Aniara',
        en: 'Aniara Dual-Track Pipeline Architecture',
        kr: 'Aniara 파이프라인 아키텍처 다이어그램',
      },
      roleTag: {
        vi: 'BLUEPRINT KIẾN TRÚC SVG',
        en: 'SYSTEM ARCHITECTURE SVG',
        kr: '시스템 아키텍처 SVG',
      },
      fileName: 'aniara_pipeline_architecture.svg',
      fileSize: '4.7 KB',
      ratio: 'Vector Architecture Diagram',
      svgUrl: '/assets/aniara/aniara_pipeline_architecture.svg',
      viewBox: '0 0 1200 600',
      specs: {
        vi: {
          structure: 'Sơ đồ luồng dữ liệu từ Three.js Preprod → Figma Weave V2V/I2V → Remotion Master.',
          metrics: 'Đồng bộ 10 shots (0.0s – 102.45s) trên hệ quy chiếu 24fps.',
          ratioBreakdown: 'Nhánh 12fps Claymation (S01–S03, S05–S06, S08) + Nhánh 24fps Orbital (S04, S06c, S07, S09).',
          groundContact: 'Xuất bản Master 1920×1080 MP4 lưu trữ trên Cloudflare R2 CDN.',
        },
        en: {
          structure: 'End-to-end dataflow from Three.js Preprod → Figma Weave V2V/I2V → Remotion Master.',
          metrics: 'Synchronizes all 10 shots (0.0s – 102.45s) on a 24fps master clock.',
          ratioBreakdown: '12fps Claymation branch (S01–S03, S05–S06, S08) + 24fps Orbital branch (S04, S06c, S07, S09).',
          groundContact: 'Published as 1920×1080 AAC MP4 hosted on Cloudflare R2 CDN.',
        },
        kr: {
          structure: 'Three.js 프리프로덕션 → Figma Weave V2V/I2V → Remotion 마스터 데이터 플로우.',
          metrics: '24fps 마스터 클럭 기준 10개 샷(0.0s~102.45s) 동기화.',
          ratioBreakdown: '12fps 클레이메이션 브랜치 + 24fps 오비탈 브랜치.',
          groundContact: 'Cloudflare R2 CDN에 1920×1080 AAC MP4로 배포.',
        },
      },
    },
    {
      id: 'camera-hud',
      name: {
        vi: 'Camera Live-View HUD (S03b)',
        en: 'Camera Live-View HUD Overlay (S03b)',
        kr: '카메라 라이브 뷰 HUD 오버레이 (S03b)',
      },
      roleTag: {
        vi: 'VIEWFINDER OVERLAY SVG',
        en: 'VIEWFINDER HUD SVG',
        kr: '뷰파인더 HUD SVG',
      },
      fileName: 'camera_live_view_hud.svg',
      fileSize: '2.1 KB',
      ratio: '16:9 Viewfinder Reticle',
      svgUrl: '/assets/aniara/camera_live_view_hud.svg',
      viewBox: '0 0 1920 1080',
      specs: {
        vi: {
          structure: 'Lớp phủ ống ngắm Live-View vector thuần cho cảnh S03b (Bọ ngựa trên quả cầu đất sét).',
          metrics: 'Kích hoạt sau cú bấm máy của cậu bé tại mốc 15.2085s.',
          ratioBreakdown: 'Khung lấy nét trung tâm, vạch chia 16:9 và chỉ báo REC monochrome.',
          groundContact: 'Hiển thị sắc nét ở mọi độ phân giải 1080p/4K trong Remotion.',
        },
        en: {
          structure: 'Pure vector Live-View viewfinder overlay used in S03b (Mantis HUD sequence).',
          metrics: 'Triggered immediately after the boy clicks the shutter at 15.2085s.',
          ratioBreakdown: 'Center focus reticle, 16:9 safe-frame ticks, and monochrome REC telemetry.',
          groundContact: 'Resolution-independent SVG composited inside Remotion.',
        },
        kr: {
          structure: 'S03b 사마귀 HUD 시퀀스에 사용된 순수 벡터 라이브 뷰 뷰파인더 오버레이.',
          metrics: '15.2085초 셔터 클릭 직후 활성화.',
          ratioBreakdown: '중앙 포커스 레티클 및 16:9 세이프 프레임 마커.',
          groundContact: 'Remotion 내에서 해상도 독립적으로 합성.',
        },
      },
    },
  ],

  // ─── BLOCK 5: DUAL-TRACK ARCHITECTURE ───
  architecture: {
    visualTrack: {
      tool: 'Three.js + Figma Weave',
      role: {
        vi: 'Dựng hình 3D tiền kỳ, xuất Depth/RGBA pass và sinh chuyển động claymation/quỹ đạo V2V & I2V.',
        en: '3D preprod blocking, Depth/RGBA pass extraction, and generative V2V/I2V claymation & orbital motion.',
        kr: '3D 프리프로덕션 블로킹, 뎁스/RGBA 패스 추출 및 Weave V2V/I2V 모션 생성.',
      },
    },
    codeTrack: {
      tool: 'Remotion + TypeScript',
      role: {
        vi: 'Lắp ghép 10 shots theo timecode chính xác, áp dụng B&W grade, HUD S03b, vignette và screen-blended outro.',
        en: 'Deterministic 10-shot assembly, B&W color grading, S03b HUD overlay, vignette, and screen-blended outro.',
        kr: '10개 샷 타임라인 조립, 흑백 그레이딩, S03b HUD, 비네팅 및 스크린 블렌드 아웃트로 합성.',
      },
    },
    guardrails: [
      'B&W Grade: grayscale(1.0) contrast(1.04)',
      '0 Frozen Frames (S07/S08/S09 Probed)',
      'Audio Gatekeeper: AAC 0.0 dB Peak',
      '102.45s Exact Master Clock (2,459f @ 24fps)',
    ],
  },

  pipelineRunbook: {
    sectionBadge: 'ANIARA // 24FPS MONOCHROME PIPELINE',
    snippets: [
      {
        id: 'aniara-schema-contract',
        filePath: 'src/schemas/aniaraFilmSchema.ts',
        language: 'ts',
        title: {
          vi: 'Zod Schema & Hợp Đồng Timeline 10 Shots (24fps / 102.45s)',
          en: 'Zod Schema & 10-Shot Timeline Contract (24fps / 102.45s)',
          kr: 'Zod 스키마 및 10샷 타임라인 계약 (24fps / 102.45초)',
        },
        code: `// src/schemas/aniaraFilmSchema.ts + site-configs/aniara/config.json
const ShotSchema = z.object({
  shot_id: z.string().min(1),
  label: z.string().min(1),
  start_sec: z.number().nonnegative(),
  duration_sec: z.number().positive(),
  effective_fps: z.number().int().positive(), // 12fps clay | 24fps orbital
  notes: z.string(),
});

export const AniaraFilmSchema = z.object({
  project_id: z.literal('aniara'),
  specs: z.object({
    aspect_ratio: z.literal('16:9'),
    width: z.literal(1920),
    height: z.literal(1080),
    fps: z.literal(24),
    duration_sec: z.literal(102.45),
    audio_codec: z.literal('aac'),
    color_grade: z.literal('B&W (grayscale 1.0, contrast 1.04)'),
  }),
  shots: z.array(ShotSchema).min(10), // S01_greenhouse_mantis .. S09_two_trails_outro
});`,
      },
      {
        id: 'aniara-postprod-grade',
        filePath: 'remotion/postprod/S09_TwoTrailsOutro.tsx',
        language: 'tsx',
        title: {
          vi: 'Hậu Kỳ Remotion: B&W Grade, Crossfade 12/24fps & Screen Outro',
          en: 'Remotion Postprod: B&W Grade, 12/24fps Crossfades & Screen Outro',
          kr: 'Remotion 포스트프로덕션: 흑백 그레이딩, 12/24fps 크로스페이드 & 아웃트로',
        },
        code: `// Mixed-Cadence (12fps Clay + 24fps Weave V2V) & Monochrome Master Grade
<AbsoluteFill style={{ filter: 'grayscale(1.0) contrast(1.04)', backgroundColor: '#000' }}>
  {/* S06c (24fps) -> 0.8s crossfade -> S07 (121f, 0 frozen) -> 0.6s -> S08 (12fps) */}
  <Sequence from={Math.round(97.7 * 24)} durationInFrames={Math.round(4.75 * 24)}>
    <OffthreadVideo src={staticFile('weave_media/s09_v2v_trimmed_4.75s.mp4')} />
    <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: trailConvergenceOpacity }}>
      {/* Converges at 100.95s, fades to black at 102.45s (2,459f) */}
      <S09_TwoTrailsOutro convergeAtSec={100.95} fadeEndSec={102.45} />
    </AbsoluteFill>
  </Sequence>
</AbsoluteFill>`,
      },
    ],
  },

  // ─── BLOCK 6: SCENE MATRIX (ALL 10 SHOTS) ───
  sceneMatrix: [
    {
      cutNumber: 'S01_greenhouse_mantis',
      frameRange: '0.00s – 4.00s (4.00s @ 12fps)',
      title: {
        vi: 'S01 · Bọ Ngựa Nhà Kính & Quả Cầu Đất Sét',
        en: 'S01 · Greenhouse Mantis & Static Clay Ball',
        kr: 'S01 · 온실 사마귀 & 정적 클레이 볼',
      },
      visualPrompt: 'Clay ball static 0–2s; mantis climbs and settles on top curvature inside monochrome greenhouse.',
      koreanDialogue: 'Claymation 12fps • Preprod Depth + Mantis Motion',
      translation: {
        vi: 'Quả cầu đất sét đứng yên 0–2s; bọ ngựa leo lên và đậu trên đỉnh cong.',
        en: 'Clay ball holds static 0–2s; mantis climbs and settles on top curvature.',
        kr: '클레이 볼 0~2초 정지; 사마귀가 곡면 정상으로 올라가 자리 잡음.',
      },
      remotionPhysics: 'effective_fps: 12 | start_sec: 0.0 | duration_sec: 4.0',
    },
    {
      cutNumber: 'S02_sculpt_clay_camera',
      frameRange: '4.00s – 13.30s (9.30s @ 12fps)',
      title: {
        vi: 'S02 · Đôi Tay Nặn Máy Ảnh Đất Sét Cổ',
        en: 'S02 · Hands Sculpting Rough Vintage Clay Camera',
        kr: 'S02 · 빈티지 클레이 카메라를 빚는 손',
      },
      visualPrompt: 'Close-up tactile sculpting of rough vintage clay camera body and lens barrel.',
      koreanDialogue: 'Claymation 12fps • Three.js Camera RGBA Reference',
      translation: {
        vi: 'Cận cảnh đôi tay nặn thân máy ảnh đất sét cổ điển thô mộc.',
        en: 'Close-up tactile sculpting of rough vintage clay camera.',
        kr: '거친 빈티지 클레이 카메라를 빚는 손길의 클로즈업.',
      },
      remotionPhysics: 'effective_fps: 12 | start_sec: 4.0 | duration_sec: 9.3',
    },
    {
      cutNumber: 'S03_boy_camera_shutter',
      frameRange: '13.30s – 21.30s (8.00s @ 12fps)',
      title: {
        vi: 'S03 · Cậu Bé Ngắm Máy & Live-View POV',
        en: 'S03 · OTS Boy Aims Camera & Live-View POV',
        kr: 'S03 · 카메라를 겨누는 소년 & 라이브 뷰 POV',
      },
      visualPrompt: 'S03a boy aims & clicks shutter at 15.2085s (no HUD), then Live-View POV on mantis (S03b) and Loam push-in (S03c).',
      koreanDialogue: 'Shutter Click @ 15.2085s → camera_live_view_hud.svg',
      translation: {
        vi: 'S03a cậu bé ngắm và bấm máy lúc 15.2085s, chuyển sang góc nhìn Live-View HUD (S03b) và đẩy vào Loam (S03c).',
        en: 'S03a boy aims & clicks shutter at 15.2085s, cutting to Live-View POV on mantis (S03b) and Loam push-in (S03c).',
        kr: '15.2085초 셔터 클릭 후 사마귀 라이브 뷰 HUD(S03b) 및 롬 푸시인(S03c)으로 전환.',
      },
      remotionPhysics: 'effective_fps: 12 | start_sec: 13.3 | duration_sec: 8.0',
    },
    {
      cutNumber: 'S04_portal_macro_drift',
      frameRange: '21.30s – 39.75s (18.45s @ 24fps)',
      title: {
        vi: 'S04 · Trôi Cận Cảnh Cổng Không Gian (24fps)',
        en: 'S04 · Portal Macro Drift (Smooth 24fps)',
        kr: 'S04 · 포탈 매크로 드리프트 (24fps)',
      },
      visualPrompt: 'Smooth 24fps macro drift from dandelion pickup through milk carton zoom portal.',
      koreanDialogue: 'Smooth 24fps • Dandelion Pickup & Milk Carton Zoom',
      translation: {
        vi: 'Chuyển động macro 24fps mượt mà từ nhành bồ công anh qua cổng zoom hộp sữa.',
        en: 'Smooth 24fps macro drift from dandelion pickup into milk carton zoom.',
        kr: '민들레 픽업에서 우유 팩 줌 포탈로 이어지는 부드러운 24fps 매크로 드리프트.',
      },
      remotionPhysics: 'effective_fps: 24 | start_sec: 21.3 | duration_sec: 18.45',
    },
    {
      cutNumber: 'S05_cyberpunk_arm',
      frameRange: '39.75s – 69.85s (30.10s @ 12fps)',
      title: {
        vi: 'S05 · Cánh Tay Cơ Khí Thức Tỉnh',
        en: 'S05 · Cyberpunk Prosthetic Arm Awakening',
        kr: 'S05 · 사이버펑크 의수 각성',
      },
      visualPrompt: 'Extended 30.1s sequence featuring articulated Cera & wire composite awakening.',
      koreanDialogue: 'Claymation 12fps • Cera & Wire Composite',
      translation: {
        vi: 'Trường đoạn dài 30.1s với cánh tay giả cơ khí và dây dẫn thức tỉnh.',
        en: '30.1s centerpiece sequence of the cyberpunk prosthetic arm awakening.',
        kr: '세라 및 와이어 컴포지트로 구성된 30.1초 길이의 의수 각성 시퀀스.',
      },
      remotionPhysics: 'effective_fps: 12 | start_sec: 39.75 | duration_sec: 30.1',
    },
    {
      cutNumber: 'S06_piano_crash_hall',
      frameRange: '69.85s – 83.85s (14.00s @ 12fps)',
      title: {
        vi: 'S06 · Đại Sảnh Đàn Piano Đất Sét Vỡ',
        en: 'S06 · Clay Piano Crash Hall',
        kr: 'S06 · 클레이 피아노 크래시 홀',
      },
      visualPrompt: 'Shale interior hall culminating in the clay piano & glass crash.',
      koreanDialogue: 'Claymation 12fps • 0.4s Crossfade Handoff',
      translation: {
        vi: 'Không gian đại sảnh đá phiến dẫn tới cú va chạm vỡ kính và đàn piano đất sét.',
        en: 'Shale interior hall leading into the clay piano and glass crash.',
        kr: '셰일 홀 내부에서 클레이 피아노와 유리 충돌로 이어지는 시퀀스.',
      },
      remotionPhysics: 'effective_fps: 12 | start_sec: 69.85 | duration_sec: 14.0',
    },
    {
      cutNumber: 'S06c_yacht_ocean_pullback',
      frameRange: '83.45s – 89.90s (6.45s @ 24fps)',
      title: {
        vi: 'S06c · Du Thuyền Đất Sét & Biển Đêm (24fps)',
        en: 'S06c · Clay Luxury Yacht Ocean Pullback (Smooth 24fps)',
        kr: 'S06c · 클레이 요트 바다 풀백 (24fps)',
      },
      visualPrompt: '0.4s crossfade from S06b glass crash; 24fps yacht-to-black-ocean pullback handing off via 0.8s crossfade into S07 inner ocean.',
      koreanDialogue: 'Smooth 24fps • 0.4s In / 0.8s Out Crossfade',
      translation: {
        vi: 'Crossfade 0.4s từ cú vỡ kính S06b; kéo máy 24fps từ du thuyền ra đại dương đen, chuyển tiếp 0.8s vào S07.',
        en: '0.4s crossfade from S06b glass crash; 24fps yacht-to-black-ocean pullback handing off via 0.8s crossfade into S07.',
        kr: 'S06b 유리 충돌 후 0.4s 크로스페이드; 24fps 요트에서 검은 바다로 풀백 후 S07로 0.8s 전환.',
      },
      remotionPhysics: 'effective_fps: 24 | start_sec: 83.45 | duration_sec: 6.45',
    },
    {
      cutNumber: 'S07_aniara_pullback',
      frameRange: '89.10s – 94.10s (5.00s @ 24fps)',
      title: {
        vi: 'S07 · Kéo Máy Con Tàu Aniara (Weave V2V)',
        en: 'S07 · Aniara Pullback (Smooth 24fps Weave V2V)',
        kr: 'S07 · 아니아라 풀백 (24fps Weave V2V)',
      },
      visualPrompt: 'Weave V2V 24fps pullback (121 frames / 5.042s probed, 0 frozen frames); 0.6s crossfade handoff into S08.',
      koreanDialogue: 'Weave V2V 24fps • 121f Probed, 0 Frozen',
      translation: {
        vi: 'Kéo máy Weave V2V 24fps (121 frames, 0 frozen frames); crossfade 0.6s vào S08.',
        en: 'Weave V2V 24fps pullback (121 frames probed, 0 frozen frames); 0.6s crossfade into S08.',
        kr: 'Weave V2V 24fps 풀백 (121프레임 검증, 정지 프레임 0); S08로 0.6s 크로스페이드.',
      },
      remotionPhysics: 'effective_fps: 24 | start_sec: 89.1 | duration_sec: 5.0',
    },
    {
      cutNumber: 'S08_cosmos_drift_loop',
      frameRange: '93.50s – 98.50s (5.00s @ 12fps)',
      title: {
        vi: 'S08 · Trôi Quỹ Đạo Barycenter 3D',
        en: 'S08 · Barycenter 3D Drift (Weave I2V + 12fps Cadence)',
        kr: 'S08 · 무게중심 3D 드리프트 (12fps)',
      },
      visualPrompt: 'Weave I2V 12fps cadence (5.0s clean, 0 frozen frames) + Remotion radial vignette & barycenter glow; 0.8s crossfade into S09.',
      koreanDialogue: 'Weave I2V 12fps • Radial Vignette & Barycenter Glow',
      translation: {
        vi: 'Weave I2V nhịp 12fps (5.0s sạch, 0 frozen frames) + vignette xuyên tâm & quầng sáng barycenter trong Remotion.',
        en: 'Weave I2V 12fps cadence (5.0s clean, 0 frozen frames) + Remotion radial vignette & barycenter glow.',
        kr: 'Weave I2V 12fps 리듬 + Remotion 방사형 비네팅 및 바리센터 글로우.',
      },
      remotionPhysics: 'effective_fps: 12 | start_sec: 93.5 | duration_sec: 5.0',
    },
    {
      cutNumber: 'S09_two_trails_outro',
      frameRange: '97.70s – 102.45s (4.75s @ 24fps)',
      title: {
        vi: 'S09 · Hai Vệt Sáng Hội Tụ (Outro)',
        en: 'S09 · Two Trails of Light Outro (Weave V2V + Screen Trails)',
        kr: 'S09 · 두 줄기 빛 아웃트로 (24fps)',
      },
      visualPrompt: 'Weave V2V trimmed at 4.75s (before frozen tail) with screen-blended S09_TwoTrailsOutro converging at 100.95s and fading to black at 102.45s.',
      koreanDialogue: 'Screen-Blended Trails • Converge 100.95s → Fade 102.45s',
      translation: {
        vi: 'Weave V2V cắt sạch ở 4.75s kết hợp dải sáng screen-blend hội tụ tại 100.95s và fade to black tại 102.45s.',
        en: 'Weave V2V trimmed at 4.75s with screen-blended S09_TwoTrailsOutro converging at 100.95s and fading to black at 102.45s.',
        kr: '4.75초 컷오프 후 100.95초에 수렴하고 102.45초에 페이드 아웃되는 두 줄기 빛.',
      },
      remotionPhysics: 'effective_fps: 24 | start_sec: 97.7 | duration_sec: 4.75',
    },
  ],

  // ─── BLOCK 6.5: BEHIND THE SEAMS (2 APPROVED SOURCES) ───
  behindTheSeams: [
    {
      folder: '01 · Weave AI Clips & Plates',
      title: {
        en: '01 · Weave AI Clips & Plates',
        vi: '01 · Video & Khung Hình Weave AI',
        kr: '01 · Weave AI 클립 & 플레이트',
      },
      items: [
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s01_clay_mantis.mp4', label: 'S01 CLAY MANTIS', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s02_swing.mp4', label: 'S02 SWING', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s02a_mantis_leaf.mp4', label: 'S02A MANTIS LEAF', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s02b_hands_camera.mp4', label: 'S02B HANDS CAMERA', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s03a_boy_aim.mp4', label: 'S03A BOY AIM', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s03b_mantis_live.mp4', label: 'S03B MANTIS LIVE', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s03c_loam_push.mp4', label: 'S03C LOAM PUSH', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s04a1_loam_door.mp4', label: 'S04A1 LOAM DOOR', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s04a2_loam_dandelion.mp4', label: 'S04A2 LOAM DANDELION', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s04a_seed_fall.mp4', label: 'S04A SEED FALL', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s04b1_window_plant.mp4', label: 'S04B1 WINDOW PLANT', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s04b2_water_sprout.mp4', label: 'S04B2 WATER SPROUT', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s04c_window_exit.mp4', label: 'S04C WINDOW EXIT', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05a_cera_screen.mp4', label: 'S05A CERA SCREEN', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05a_wire_cyber.mp4', label: 'S05A WIRE CYBER', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05b1_a_pickup.mp4', label: 'S05B1 A PICKUP', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05b1_b_machine.mp4', label: 'S05B1 B MACHINE', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05b1_c_hand_cast.mp4', label: 'S05B1 C HAND CAST', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05b1_shale_clay.mp4', label: 'S05B1 SHALE CLAY', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05b2_shale_arm.mp4', label: 'S05B2 SHALE ARM', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s05c_slip_glass.mp4', label: 'S05C SLIP GLASS', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s06a_intro.mp4', label: 'S06A INTRO', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s06a_piano_sculpt.mp4', label: 'S06A PIANO SCULPT', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s06b_piano_crash.mp4', label: 'S06B PIANO CRASH', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s07_aniara_v2v.mp4', label: 'S07 ANIARA V2V', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s08a_i2v_export.mp4', label: 'S08A I2V EXPORT', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s08a_i2v.mp4', label: 'S08A I2V', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s09_v2v_export.mp4', label: 'S09 V2V EXPORT', type: 'video' },
        { src: 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/aniara/behind_the_seams/weave_media/s09_v2v.mp4', label: 'S09 V2V', type: 'video' },
      ],
    },
    {
      folder: '02 · Scene Composites & QA Sheets',
      title: {
        en: '02 · Scene Composites & QA Sheets',
        vi: '02 · Bảng Tổng Hợp Cảnh & Kiểm Định QA',
        kr: '02 · 씬 컴포지트 & QA 시트',
      },
      items: [
        { src: '/assets/aniara/behind_the_seams/qa_sheets/cera_frame.png', label: 'CERA FRAME', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s05a_a.png', label: 'S05A A', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s05a_b.png', label: 'S05A B', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/bw_s01.png', label: 'BW S01', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/bw_s04.png', label: 'BW S04', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/bw_s05a.png', label: 'BW S05A', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/bw_s05b1c.png', label: 'BW S05B1C', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/bw_s06b.png', label: 'BW S06B', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/bw_s08.png', label: 'BW S08', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f024_s01.png', label: 'F024 S01', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f1116.png', label: 'F1116', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f140_swing.png', label: 'F140 SWING', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f140_swing_fixed.png', label: 'F140 SWING FIXED', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f180_s02a_jump.png', label: 'F180 S02A JUMP', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f2009.png', label: 'F2009', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f2023.png', label: 'F2023', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f2100_outro.png', label: 'F2100 OUTRO', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f240_s02b.png', label: 'F240 S02B', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f264_flash.png', label: 'F264 FLASH', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f280_s02b_end.png', label: 'F280 S02B END', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f280_s03a_boy.png', label: 'F280 S03A BOY', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f310_hud.png', label: 'F310 HUD', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f334_shutter_sync.png', label: 'F334 SHUTTER SYNC', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f340_s03b_mantis_hud.png', label: 'F340 S03B MANTIS HUD', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f420_s03c_loam_hud.png', label: 'F420 S03C LOAM HUD', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f959.png', label: 'F959', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/f_shutter_synced.png', label: 'F SHUTTER SYNCED', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_bw_consistency_strip.png', label: 'QA BW CONSISTENCY STRIP', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s04a1_pickup.png', label: 'QA S04A1 PICKUP', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s04a_seed_fall.png', label: 'QA S04A SEED FALL', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s04b1_carton_zoom.png', label: 'QA S04B1 CARTON ZOOM', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s04c.png', label: 'QA S04C', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s05a_billboard_check.png', label: 'QA S05A BILLBOARD CHECK', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s05a_composite.png', label: 'QA S05A COMPOSITE', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s05b1_abc_grid.png', label: 'QA S05B1 ABC GRID', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s06b.png', label: 'QA S06B', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s06c_p00_window_lock.png', label: 'QA S06C P00 WINDOW LOCK', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s06c_p25_deck_lights.png', label: 'QA S06C P25 DECK LIGHTS', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s06c_p65_yacht_waves.png', label: 'QA S06C P65 YACHT WAVES', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s06c_table_clay_ball.png', label: 'QA S06C TABLE CLAY BALL', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s06c_to_s07_crossfade.png', label: 'QA S06C TO S07 CROSSFADE', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s07_cosmos.png', label: 'QA S07 COSMOS', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s07_p00_inner_ocean.png', label: 'QA S07 P00 INNER OCEAN', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s07_p30_dome_emerge.png', label: 'QA S07 P30 DOME EMERGE', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s07_p65_mid_pullback.png', label: 'QA S07 P65 MID PULLBACK', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s07_p95_hero_wide.png', label: 'QA S07 P95 HERO WIDE', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s07_v2v_grid.png', label: 'QA S07 V2V GRID', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s08_barycenter.png', label: 'QA S08 BARYCENTER', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s08_s09_weave_grid.png', label: 'QA S08 S09 WEAVE GRID', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_s09_two_trails.png', label: 'QA S09 TWO TRAILS', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/qa_transitions_and_flip.png', label: 'QA TRANSITIONS AND FLIP', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s02_swing_mid.png', label: 'S02 SWING MID', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s03_survey_sheet.png', label: 'S03 SURVEY SHEET', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s04b1_closeup_end.png', label: 'S04B1 CLOSEUP END', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s04b1_closeup_start.png', label: 'S04B1 CLOSEUP START', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s04b1_s02swing_survey.png', label: 'S04B1 S02SWING SURVEY', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s05a_wire_billboard_grid.png', label: 'S05A WIRE BILLBOARD GRID', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s05b1_abc_survey.png', label: 'S05B1 ABC SURVEY', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s06a_intro_survey.png', label: 'S06A INTRO SURVEY', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s06c_p000.png', label: 'S06C P000', type: 'image' },
        { src: '/assets/aniara/behind_the_seams/qa_sheets/s06c_p008.png', label: 'S06C P008', type: 'image' },
      ],
    },
  ],

  // ─── BLOCK 6.8: PRODUCTION BLUEPRINT STORYBOARD VIEWER ───
  productionBlueprint: {
    sectionTitle: {
      vi: 'BẢNG PHÂN CẢNH & STORYBOARD ANIARA',
      en: 'ANIARA STORYBOARD & QA PLATES',
      kr: 'ANIARA 스토리보드 & QA 플레이트',
    },
    subtitle: {
      vi: '13 tấm keyframe storyboard & QA verification strips từ tiền kỳ Three.js đến hậu kỳ monochrome 24fps.',
      en: '13 storyboard keyframe plates & QA verification strips spanning Three.js preprod to 24fps monochrome master.',
      kr: 'Three.js 프리프로덕션부터 24fps 흑백 마스터까지의 13개 스토리보드 및 QA 검증 플레이트.',
    },
    pdfLabel: {
      vi: 'TẢI PRODUCTION SPEC PDF',
      en: 'DOWNLOAD PRODUCTION SPEC PDF',
      kr: '프로덕션 스펙 PDF 다운로드',
    },
    scenes: [
      {
        id: 'S01',
        tabLabel: 'S01',
        phaseTag: { vi: '12FPS CLAY', en: '12FPS CLAY', kr: '12FPS 클레이' },
        title: { vi: 'Greenhouse Mantis', en: 'Greenhouse Mantis', kr: '온실 사마귀' },
        timecode: '0.00s – 4.00s @ 12fps',
        plateImageUrl: '/storyboard/aniara/s01_greenhouse_mantis.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'THREE.JS DEPTH + WEAVE',
        voiceover: {
          en: 'Clay ball static 0–2s; mantis climbs and settles on top curvature.',
          vn: 'Quả cầu đất sét đứng yên 0–2s; bọ ngựa leo lên đỉnh cong.',
        },
        visualActing: {
          vi: 'Bối cảnh nhà kính đơn sắc, bọ ngựa bò lên quả cầu đất sét.',
          en: 'Monochrome greenhouse interior with mantis climbing clay sphere.',
          kr: '모노크롬 온실 내부에서 클레이 구체를 오르는 사마귀.',
        },
        motionSpecs: {
          vi: 'effective_fps: 12 | preprod_s01_bg_depth + mantis_motion',
          en: 'effective_fps: 12 | preprod_s01_bg_depth + mantis_motion',
          kr: 'effective_fps: 12 | preprod_s01_bg_depth + mantis_motion',
        },
        audioSfxCue: {
          vi: 'Âm nền nhà kính tĩnh lặng & tiếng chạm đất sét nhẹ.',
          en: 'Ambient greenhouse room tone & subtle tactile clay foley.',
          kr: '온실 앰비언스 및 미세한 클레이 질감 폴리.',
        },
      },
      {
        id: 'S02',
        tabLabel: 'S02',
        phaseTag: { vi: '12FPS CLAY', en: '12FPS CLAY', kr: '12FPS 클레이' },
        title: { vi: 'Sculpt Clay Camera', en: 'Sculpt Clay Camera', kr: '클레이 카메라 조각' },
        timecode: '4.00s – 13.30s @ 12fps',
        plateImageUrl: '/storyboard/aniara/s02_sculpt_clay_camera.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'THREE.JS CAM RGBA',
        voiceover: {
          en: 'Hands sculpting rough vintage clay camera.',
          vn: 'Đôi tay nặn máy ảnh đất sét cổ điển thô mộc.',
        },
        visualActing: {
          vi: 'Cận cảnh bàn tay nặn thân máy ảnh từ đất sét.',
          en: 'Close-up hands shaping rough vintage camera out of clay.',
          kr: '점토로 빈티지 카메라를 빚는 손의 클로즈업.',
        },
        motionSpecs: {
          vi: 'effective_fps: 12 | preprod_s02_cam_rgba.mp4',
          en: 'effective_fps: 12 | preprod_s02_cam_rgba.mp4',
          kr: 'effective_fps: 12 | preprod_s02_cam_rgba.mp4',
        },
        audioSfxCue: {
          vi: 'Tiếng miết đất sét & nhịp cơ học chậm.',
          en: 'Tactile clay molding & slow mechanical clicks.',
          kr: '점토 성형 마찰음 & 느린 기계음.',
        },
      },
      {
        id: 'S03a',
        tabLabel: 'S03a',
        phaseTag: { vi: '12FPS OTS', en: '12FPS OTS', kr: '12FPS OTS' },
        title: { vi: 'Boy Viewfinder Aim', en: 'Boy Viewfinder Aim', kr: '소년 뷰파인더 조준' },
        timecode: '13.30s – 15.21s @ 12fps',
        plateImageUrl: '/storyboard/aniara/s03a_boy_viewfinder.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'THREE.JS OTS CAM',
        voiceover: {
          en: 'Boy aims & clicks shutter at 15.2085s (no HUD).',
          vn: 'Cậu bé ngắm qua ống kính và bấm nút chụp lúc 15.2085s.',
        },
        visualActing: {
          vi: 'Góc máy qua vai (OTS) cậu bé giơ máy ảnh đất sét.',
          en: 'Over-the-shoulder shot of boy aiming the clay camera.',
          kr: '클레이 카메라를 겨누는 소년의 오버더숄더 샷.',
        },
        motionSpecs: {
          vi: 'effective_fps: 12 | Shutter trigger @ 15.2085s',
          en: 'effective_fps: 12 | Shutter trigger @ 15.2085s',
          kr: 'effective_fps: 12 | 셔터 트리거 @ 15.2085s',
        },
        audioSfxCue: {
          vi: 'Tiếng bấm màn trập cơ học tại 15.2085s.',
          en: 'Crisp mechanical shutter click at 15.2085s.',
          kr: '15.2085초 기계식 셔터 클릭음.',
        },
      },
      {
        id: 'S03b',
        tabLabel: 'S03b',
        phaseTag: { vi: 'HUD POV', en: 'HUD POV', kr: 'HUD POV' },
        title: { vi: 'Mantis Live-View HUD', en: 'Mantis Live-View HUD', kr: '사마귀 라이브 뷰 HUD' },
        timecode: '15.21s – 21.30s @ 12fps',
        plateImageUrl: '/storyboard/aniara/s03b_mantis_hud.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'REMOTION SVG HUD',
        voiceover: {
          en: 'Live-View POV on mantis (S03b) and Loam push-in (S03c).',
          vn: 'Góc nhìn Live-View HUD trên bọ ngựa và đẩy máy vào Loam.',
        },
        visualActing: {
          vi: 'Lớp phủ camera_live_view_hud.svg khóa nét vào bọ ngựa.',
          en: 'camera_live_view_hud.svg reticle locking focus onto mantis.',
          kr: 'camera_live_view_hud.svg 레티클이 사마귀에 포커스 고정.',
        },
        motionSpecs: {
          vi: 'effective_fps: 12 | preprod_s03b_foliage_depth.mp4',
          en: 'effective_fps: 12 | preprod_s03b_foliage_depth.mp4',
          kr: 'effective_fps: 12 | preprod_s03b_foliage_depth.mp4',
        },
        audioSfxCue: {
          vi: 'Tín hiệu lấy nét điện tử & âm nền căng nhẹ.',
          en: 'Viewfinder focus chirp & rising ambient drone.',
          kr: '뷰파인더 포커스 비프음 & 앰비언트 드론.',
        },
      },
      {
        id: 'S04a',
        tabLabel: 'S04a',
        phaseTag: { vi: '24FPS MACRO', en: '24FPS MACRO', kr: '24FPS 매크로' },
        title: { vi: 'Dandelion Pickup', en: 'Dandelion Pickup', kr: '민들레 픽업' },
        timecode: '21.30s – 30.50s @ 24fps',
        plateImageUrl: '/storyboard/aniara/s04a_dandelion_pickup.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'WEAVE SMOOTH 24FPS',
        voiceover: {
          en: 'Portal macro drift opening beat at smooth 24fps.',
          vn: 'Nhịp mở đầu cú trôi macro 24fps qua nhành bồ công anh.',
        },
        visualActing: {
          vi: 'Chuyển động 24fps mượt mà nhặt nhành bồ công anh.',
          en: 'Smooth 24fps macro drift picking up dandelion.',
          kr: '24fps로 부드럽게 이어지는 민들레 픽업 매크로 샷.',
        },
        motionSpecs: {
          vi: 'effective_fps: 24 | Portal macro drift Part A',
          en: 'effective_fps: 24 | Portal macro drift Part A',
          kr: 'effective_fps: 24 | 포탈 매크로 드리프트 Part A',
        },
        audioSfxCue: {
          vi: 'Tiếng gió nhẹ và âm hưởng không gian mở rộng.',
          en: 'Soft air swell and widening spatial resonance.',
          kr: '부드러운 바람 소리 및 공간 공명.',
        },
      },
      {
        id: 'S04b',
        tabLabel: 'S04b',
        phaseTag: { vi: '24FPS ZOOM', en: '24FPS ZOOM', kr: '24FPS 줌' },
        title: { vi: 'Milk Carton Zoom', en: 'Milk Carton Zoom', kr: '우유 팩 줌' },
        timecode: '30.50s – 39.75s @ 24fps',
        plateImageUrl: '/storyboard/aniara/s04b_milk_carton_zoom.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'WEAVE SMOOTH 24FPS',
        voiceover: {
          en: 'Continuous 24fps zoom into milk carton portal.',
          vn: 'Cú zoom 24fps liên tục xuyên vào cổng hộp sữa.',
        },
        visualActing: {
          vi: 'Ống kính tiến sâu vào hộp sữa đất sét để chuyển sang thế giới cơ khí.',
          en: 'Continuous macro push-in through milk carton portal.',
          kr: '우유 팩 포탈 내부로 깊이 들어가는 연속 줌 인.',
        },
        motionSpecs: {
          vi: 'effective_fps: 24 | Portal macro drift Part B',
          en: 'effective_fps: 24 | Portal macro drift Part B',
          kr: 'effective_fps: 24 | 포탈 매크로 드리프트 Part B',
        },
        audioSfxCue: {
          vi: 'Hiệu ứng whoosh trầm chuyển tầng không gian.',
          en: 'Sub-bass portal whoosh transitioning into S05.',
          kr: 'S05로 전환되는 서브 베이스 포탈 우쉬.',
        },
      },
      {
        id: 'S05a',
        tabLabel: 'S05a',
        phaseTag: { vi: '12FPS COMPOSITE', en: '12FPS COMPOSITE', kr: '12FPS 컴포지트' },
        title: { vi: 'Cera & Wire Composite', en: 'Cera & Wire Composite', kr: '세라 & 와이어 컴포지트' },
        timecode: '39.75s – 69.85s @ 12fps',
        plateImageUrl: '/storyboard/aniara/s05a_cera_wire_composite.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'WEAVE + REMOTION',
        voiceover: {
          en: 'Cyberpunk prosthetic arm awakening (30.1s).',
          vn: 'Cánh tay cơ khí cyberpunk thức tỉnh trong 30.1s.',
        },
        visualActing: {
          vi: 'Cánh tay giả kết nối dây dẫn và khớp gốm trắng đen.',
          en: 'Prosthetic ceramic arm & wire composite awakening.',
          kr: '세라믹 의수와 와이어가 결합되어 깨어나는 30.1초 씬.',
        },
        motionSpecs: {
          vi: 'effective_fps: 12 | duration_sec: 30.1',
          en: 'effective_fps: 12 | duration_sec: 30.1',
          kr: 'effective_fps: 12 | duration_sec: 30.1',
        },
        audioSfxCue: {
          vi: 'Nhịp servo cơ khí & xung điện đồng bộ.',
          en: 'Articulated servo hums & rhythmic electrical pulses.',
          kr: '서보 모터 작동음 및 리드미컬한 전기 펄스.',
        },
      },
      {
        id: 'S06b',
        tabLabel: 'S06b',
        phaseTag: { vi: '12FPS HALL', en: '12FPS HALL', kr: '12FPS 홀' },
        title: { vi: 'Shale Interior & Piano Crash', en: 'Shale Interior & Piano Crash', kr: '셰일 홀 & 피아노 충돌' },
        timecode: '69.85s – 83.85s @ 12fps',
        plateImageUrl: '/storyboard/aniara/s06b_shale_interior.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'WEAVE + CROSSFADE',
        voiceover: {
          en: 'Clay piano crash hall handing off via 0.4s crossfade into S06c.',
          vn: 'Đại sảnh đàn piano đất sét vỡ kính, crossfade 0.4s sang du thuyền.',
        },
        visualActing: {
          vi: 'Đại sảnh đá phiến và cú va chạm đàn piano vỡ kính.',
          en: 'Shale hall interior culminating in piano & glass shatter.',
          kr: '셰일 홀 내부에서 피아노와 유리가 부서지는 클라이맥스.',
        },
        motionSpecs: {
          vi: 'effective_fps: 12 | 0.4s crossfade into S06c',
          en: 'effective_fps: 12 | 0.4s crossfade into S06c',
          kr: 'effective_fps: 12 | S06c로 0.4s 크로스페이드',
        },
        audioSfxCue: {
          vi: 'Hợp âm piano trầm vang & tiếng kính vỡ.',
          en: 'Resonant low piano chord & shattering glass.',
          kr: '낮은 피아노 화음 및 유리 파쇄음.',
        },
      },
      {
        id: 'S07',
        tabLabel: 'S07',
        phaseTag: { vi: '24FPS WEAVE V2V', en: '24FPS WEAVE V2V', kr: '24FPS WEAVE V2V' },
        title: { vi: 'Cosmos Dome Pullback', en: 'Cosmos Dome Pullback', kr: '코스모스 돔 풀백' },
        timecode: '89.10s – 94.10s @ 24fps',
        plateImageUrl: '/storyboard/aniara/s07_cosmos_dome.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'WEAVE V2V (121F)',
        voiceover: {
          en: 'Aniara Pullback — 121 frames / 5.042s probed, 0 frozen frames.',
          vn: 'Kéo máy Aniara 24fps mượt mà, kiểm định 121 frames không đứng hình.',
        },
        visualActing: {
          vi: 'Kéo máy rời vòm kính con tàu Aniara ra ngoài không gian.',
          en: 'Smooth 24fps pullback from the Aniara cosmos dome.',
          kr: '아니아라 코스모스 돔에서 우주로 빠져나오는 24fps 풀백.',
        },
        motionSpecs: {
          vi: 'effective_fps: 24 | preprod_s07_motion.mp4 | 0.6s crossfade',
          en: 'effective_fps: 24 | preprod_s07_motion.mp4 | 0.6s crossfade',
          kr: 'effective_fps: 24 | preprod_s07_motion.mp4 | 0.6s 크로스페이드',
        },
        audioSfxCue: {
          vi: 'Âm vang vũ trụ sâu lắng chuyển vào quỹ đạo.',
          en: 'Deep orbital synth swell entering space.',
          kr: '우주 공간으로 진입하는 깊은 오비탈 신스 스웰.',
        },
      },
      {
        id: 'S08',
        tabLabel: 'S08',
        phaseTag: { vi: '12FPS I2V', en: '12FPS I2V', kr: '12FPS I2V' },
        title: { vi: 'Barycenter Orbit Drift', en: 'Barycenter Orbit Drift', kr: '무게중심 궤도 드리프트' },
        timecode: '93.50s – 98.50s @ 12fps',
        plateImageUrl: '/storyboard/aniara/s08_barycenter_orbit.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'WEAVE I2V + REMOTION',
        voiceover: {
          en: 'Barycenter 3D drift + Remotion radial vignette & glow.',
          vn: 'Quỹ đạo barycenter 3D kết hợp vignette & quầng sáng Remotion.',
        },
        visualActing: {
          vi: 'Hai thiên thể xoay quanh trọng tâm chung trong không gian đen.',
          en: 'Dual bodies drifting around barycenter with radial vignette.',
          kr: '공통 무게중심을 도는 천체와 방사형 비네팅.',
        },
        motionSpecs: {
          vi: 'effective_fps: 12 | preprod_s08a + s08b_motion.mp4',
          en: 'effective_fps: 12 | preprod_s08a + s08b_motion.mp4',
          kr: 'effective_fps: 12 | preprod_s08a + s08b_motion.mp4',
        },
        audioSfxCue: {
          vi: 'Nhịp trầm quỹ đạo đều đặn.',
          en: 'Steady orbital sub-harmonic pulse.',
          kr: '안정적인 궤도 서브 하모닉 펄스.',
        },
      },
      {
        id: 'S09',
        tabLabel: 'S09',
        phaseTag: { vi: '24FPS OUTRO', en: '24FPS OUTRO', kr: '24FPS 아웃트로' },
        title: { vi: 'Two Trails of Light', en: 'Two Trails of Light', kr: '두 줄기 빛 아웃트로' },
        timecode: '97.70s – 102.45s @ 24fps',
        plateImageUrl: '/storyboard/aniara/s09_two_trails.png',
        ratioTag: 'RATIO: 16:9 WIDESCREEN',
        sourceTag: 'REMOTION SCREEN BLEND',
        voiceover: {
          en: 'Converging at 100.95s and fading to black at 102.45s.',
          vn: 'Hai vệt sáng hội tụ lúc 100.95s và tắt dần lúc 102.45s.',
        },
        visualActing: {
          vi: 'Hai vệt sáng screen-blend hội tụ thành một điểm rồi fade to black.',
          en: 'Screen-blended S09_TwoTrailsOutro converging and fading to black.',
          kr: '스크린 블렌드된 두 빛의 궤적이 수렴 후 블랙 아웃.',
        },
        motionSpecs: {
          vi: 'effective_fps: 24 | preprod_s09_motion.mp4 | Trim 4.75s',
          en: 'effective_fps: 24 | preprod_s09_motion.mp4 | Trim 4.75s',
          kr: 'effective_fps: 24 | preprod_s09_motion.mp4 | 4.75s 트림',
        },
        audioSfxCue: {
          vi: 'Hòa âm kết thúc tắt dần về 0 tại 102.45s.',
          en: 'Final harmonic tail decaying cleanly at 102.45s.',
          kr: '102.45초에 깔끔하게 사라지는 엔딩 하모닉.',
        },
      },
      {
        id: 'QA1',
        tabLabel: 'QA-BW',
        phaseTag: { vi: 'QA STRIP', en: 'QA STRIP', kr: 'QA 스트립' },
        title: { vi: 'B&W Consistency Strip', en: 'B&W Consistency Strip', kr: '흑백 일관성 QA 스트립' },
        timecode: '0.00s – 102.45s AUDIT',
        plateImageUrl: '/storyboard/aniara/qa_bw_consistency_strip.png',
        ratioTag: 'RATIO: 16:9 QA MATRIX',
        sourceTag: 'COLOR GRADE AUDIT',
        voiceover: {
          en: 'Monochrome LUT verification: grayscale 1.0, contrast 1.04.',
          vn: 'Kiểm định đồng nhất độ tương phản đen trắng trên toàn bộ 10 cảnh.',
        },
        visualActing: {
          vi: 'Bảng đối chiếu sắc độ xám và độ tương phản giữa các cảnh.',
          en: 'Cross-shot luminance and monochrome consistency contact strip.',
          kr: '전체 샷의 흑백 톤 및 대비 일관성 검증 스트립.',
        },
        motionSpecs: {
          vi: 'color_grade: B&W (grayscale 1.0, contrast 1.04)',
          en: 'color_grade: B&W (grayscale 1.0, contrast 1.04)',
          kr: 'color_grade: B&W (grayscale 1.0, contrast 1.04)',
        },
        audioSfxCue: {
          vi: 'QA Audit Artifact — Visual Luminance Check.',
          en: 'QA Audit Artifact — Visual Luminance Check.',
          kr: 'QA 감사 아티팩트 — 시각적 휘도 체크.',
        },
      },
      {
        id: 'QA2',
        tabLabel: 'QA-TR',
        phaseTag: { vi: 'QA STRIP', en: 'QA STRIP', kr: 'QA 스트립' },
        title: { vi: 'Transitions & Flip QA', en: 'Transitions & Flip QA', kr: '전환 & 플립 QA' },
        timecode: 'HANDOFFS AUDIT',
        plateImageUrl: '/storyboard/aniara/qa_transitions_and_flip.png',
        ratioTag: 'RATIO: 16:9 QA MATRIX',
        sourceTag: 'TRANSITION AUDIT',
        voiceover: {
          en: 'Crossfade handoffs & flip boundary verification.',
          vn: 'Kiểm định điểm nối crossfade và ranh giới lật cảnh.',
        },
        visualActing: {
          vi: 'Dải kiểm tra các điểm nối 0.4s / 0.6s / 0.8s giữa S06–S09.',
          en: 'Verification strip for 0.4s / 0.6s / 0.8s crossfade handoffs.',
          kr: 'S06~S09 구간 0.4s / 0.6s / 0.8s 크로스페이드 전환 검증.',
        },
        motionSpecs: {
          vi: 'Zero frozen frames across S07 (121f), S08 (120f), S09 (114f).',
          en: 'Zero frozen frames across S07 (121f), S08 (120f), S09 (114f).',
          kr: 'S07(121f), S08(120f), S09(114f) 정지 프레임 제로.',
        },
        audioSfxCue: {
          vi: 'QA Audit Artifact — Transition & Timing Check.',
          en: 'QA Audit Artifact — Transition & Timing Check.',
          kr: 'QA 감사 아티팩트 — 전환 및 타이밍 체크.',
        },
      },
    ],
  },

  // ─── BLOCK 7: LEGO COMPONENT FOUNDRY ───
  components: [
    {
      name: 'Three.js Preprod Depth & RGBA Rig',
      category: '3D Mesh',
      role: {
        vi: 'Xuất bản đồ chiều sâu và góc máy 3D làm khung tham chiếu chuẩn cho S01–S03.',
        en: 'Generates 3D depth maps and RGBA camera passes locking perspective for S01–S03.',
        kr: 'S01~S03 구도 고정을 위한 3D 뎁스 맵 및 RGBA 카메라 패스 추출.',
      },
      techStack: 'Three.js WebGL',
    },
    {
      name: 'camera_live_view_hud.svg',
      category: 'HUD',
      role: {
        vi: 'Lớp phủ ống ngắm Live-View vector thuần cho cảnh S03b sau cú bấm máy.',
        en: 'Pure vector Live-View viewfinder reticle composited over S03b mantis POV.',
        kr: 'S03b 사마귀 POV 위에 합성되는 순수 벡터 뷰파인더 레티클.',
      },
      techStack: 'SVG Vector HUD',
    },
    {
      name: 'S09_TwoTrailsOutro',
      category: 'Kinetic UI',
      role: {
        vi: 'Hiệu ứng hai vệt sáng screen-blend hội tụ tại 100.95s và fade to black tại 102.45s.',
        en: 'Screen-blended dual light trail convergence at 100.95s with 102.45s fadeout.',
        kr: '100.95초 수렴 및 102.45초 페이드 아웃 스크린 블렌드 라이트 트레일.',
      },
      techStack: 'Remotion Screen Blend',
    },
    {
      name: 'Audio Gatekeeper & R2 Pipeline',
      category: 'Audio/Adapter',
      role: {
        vi: 'Kiểm định AAC 0.0 dB peak và phân phối bản master 57.4 MB qua Cloudflare R2.',
        en: 'Verifies AAC 0.0 dB audio stream and streams 57.4 MB master via Cloudflare R2.',
        kr: 'AAC 0.0 dB 오디오 스트림 검증 및 Cloudflare R2 57.4 MB 마스터 스트리밍.',
      },
      techStack: 'FFmpeg + Wrangler R2',
    },
  ],

  // ─── BLOCK 8: BUSINESS COMPARISON MATRIX ───
  comparison: [
    {
      criteria: {
        vi: 'Kiểm soát phối cảnh tiền kỳ AI',
        en: 'Pre-GenAI Camera & Depth Control',
        kr: 'AI 생성 전 카메라/심도 제어',
      },
      traditionalAe: 'Prompt thuần không khóa chiều sâu → lệch góc máy liên tục',
      videoAsCode: 'Three.js Depth + RGBA passes khóa 100% phối cảnh S01–S03',
    },
    {
      criteria: {
        vi: 'Kiểm định khung hình đứng (Frozen Frames)',
        en: 'Frozen Tail & Cadence QA',
        kr: '정지 프레임 및 케이던스 QA',
      },
      traditionalAe: 'Cắt ghép thủ công dễ sót frame đứng ở cuối clip AI',
      videoAsCode: 'Probed 0 frozen frames (S07 121f, S08 120f, S09 trimmed 4.75s)',
    },
    {
      criteria: {
        vi: 'Phân phối Master Video >25 MiB',
        en: 'Heavy Master (>25 MiB) Delivery',
        kr: '대용량 마스터(>25 MiB) 배포',
      },
      traditionalAe: 'Nén giảm chất lượng để vừa giới hạn hosting tĩnh',
      videoAsCode: 'Cloudflare R2 CDN streaming HTTP 200 (57.4 MB lossless AAC)',
    },
  ],

  // ─── BLOCK 9: DELIVERABLES HUB ───
  downloads: {
    storyboardPdf: '/downloads/aniara/aniara_production_spec.pdf',
    assetsZip: '/downloads/aniara/aniara_handover_bundle.zip',
    mp4Master: ANIARA_R2_MASTER_URL,
    aeTrapConfig: {
      title: {
        vi: 'CẢNH BÁO: DỰNG LẠI TIMELINE 10 SHOTS THỦ CÔNG TRÊN AE',
        en: 'WARNING: MANUAL 10-SHOT TIMELINE REBUILD IN AE',
        kr: '주의: AE에서 10개 샷 타임라인 수동 재구성 경고',
      },
      bodyText: {
        vi: 'Đồng bộ thủ công 10 shots (trộn lẫn 12fps & 24fps), crossfade 0.4s–0.8s và screen-blended outro sẽ rất dễ lệch frame.',
        en: 'Manually syncing 10 mixed-cadence (12fps/24fps) shots, 0.4s–0.8s crossfades, and monochrome grading in AE risks timing drift.',
        kr: '12fps와 24fps가 혼합된 10개 샷과 크로스페이드, 흑백 그레이딩을 AE에서 수동으로 맞추면 프레임 오차가 발생하기 쉽습니다.',
      },
      hireUrl: 'mailto:hello@autovideoengine.dev?subject=Aniara%20Pipeline%20Inquiry',
    },
  },

  // ─── BLOCK 10: CLI REPRODUCTION SNIPPET ───
  cliCommand: 'npm run onboard:project -- <aniara-handover-dir> aniara && npm run validate:configs',
};
