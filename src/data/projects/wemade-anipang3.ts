// src/data/projects/wemade-anipang3.ts
import { ProjectComprehensive } from '../types';

export const WEMADE_ANIPANG3_PROJECT_DATA: ProjectComprehensive = {
  "id": "wemade-anipang3",
  "brandLogo": {
    "src": "/assets/wemade-anipang3/logo/WemadeAnipang3_logo.png",
    "alt": "WEMADE ANIPANG 3"
  },
  "lobbyClips": [
    {
      "id": "anipang3-s01",
      "title": "ANIPANG 3 — S01 Sunny Sea",
      "tag": "01 // ANIPANG 3 • S01",
      "videoUrl": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/behind_the_seams/weave_media/s01_sunny_sea.mp4",
      "posterUrl": "/storyboard/wemade-anipang3/s01_sunny_sea.jpg"
    },
    {
      "id": "anipang3-s02",
      "title": "ANIPANG 3 — S02 Weather Whirlpool",
      "tag": "02 // ANIPANG 3 • S02",
      "videoUrl": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/behind_the_seams/weave_media/s02_whirlpool.mp4",
      "posterUrl": "/storyboard/wemade-anipang3/s02_whirlpool.jpg"
    },
    {
      "id": "anipang3-s03",
      "title": "ANIPANG 3 — S03 Underwater Rescue",
      "tag": "03 // ANIPANG 3 • S03",
      "videoUrl": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/behind_the_seams/weave_media/s03_underwater.mp4",
      "posterUrl": "/storyboard/wemade-anipang3/s03_underwater.jpg"
    }
  ],
  "title": "ANIPANG 3 — Rescue Ani 30s 9:16 Performance Ad",
  "client": "WEMADE PLAY // ANIPANG 3",
  "categoryBadge": "9:16 PERFORMANCE AD (AI + REMOTION)",
  "themeColor": "#0EA5E9",
  "aspectRatio": "9:16",
  "tagline": {
    "vi": "Cold Open Match-Cut → Chuyển Giao Thời Tiết Xoáy Nước → O₂ Puzzle & Nút CTA Biển Cả 2.5D (30.0s @ 30fps)",
    "en": "Cold Open Match-Cut → AI Weather-to-Whirlpool → O₂ Puzzle & 2.5D Ocean CTA (30.0s @ 30fps)",
    "kr": "콜드 오픈 매치컷 → 날씨 전환 소용돌이 → O₂ 퍼즐 & 2.5D 오션 CTA (30.0초 @ 30fps)"
  },
  "heroSummary": {
    "vi": "Video quảng cáo dọc 9:16 thời lượng 30.0s (900 frames @ 30fps) kết hợp nhân vật Ani 3D khóa tạo hình, clip chuyển giao thời tiết nắng→bão→xoáy nước, bảng gameplay giải đố 12s dưới áp lực O₂ và nút CTA biển cả 2.5D chuẩn hóa 0 vi phạm Safe Zone.",
    "en": "A 30.0s (900 frames @ 30fps) 9:16 mobile performance ad combining locked 3D Ani character assets, an AI weather-to-whirlpool sequence, a 12s underwater puzzle board under O₂ pressure, and a 2.5D ocean CTA verified with zero Safe-Zone violations.",
    "kr": "고정 3D 애니 캐릭터, 날씨 전환 소용돌이 클립, O₂ 압박 12초 퍼즐 보드, 그리고 Safe-Zone 0위반으로 검증된 2.5D 오션 CTA를 결합한 30.0초(900 프레임 @ 30fps) 9:16 퍼포먼스 광고."
  },
  "video": {
    "type": "mp4-direct",
    "mp4Url": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/anipang3_water_ad_30s.mp4",
    "durationInFrames": 900,
    "fps": 30
  },
  "telemetry": {
    "fps": 30,
    "totalFrames": 900,
    "renderTime": "30.00s MASTER",
    "resolution": "1080 × 1920 (9:16)",
    "audioSpec": "AAC 48kHz • Multi-Layer SFX & BGM",
    "linesOfCode": 1640
  },
  "strategicPillars": [
    {
      "id": "01",
      "category": {
        "vi": "KHÓA TẠO HÌNH ANI",
        "en": "ZERO CHARACTER DRIFT",
        "kr": "캐릭터 일관성 고정"
      },
      "title": {
        "vi": "Đồng Bộ Hướng Mặt & Match-Cut Cold Open",
        "en": "Flip-Synced Orientation & Cold Open Match-Cut",
        "kr": "시선 방향 통일 & 콜드 오픈 매치컷"
      },
      "description": {
        "vi": "Áp dụng scaleX(-1) riêng cho lớp video S03/S02 trong chuỗi tua ngược 1.0s–2.5s để mặt Ani đồng nhất quay trái, kết hợp translate/scale 7f cuối mỗi đoạn giúp chuyển cảnh mượt không hở mép.",
        "en": "Applies targeted scaleX(-1) to S03/S02 video layers during the 1.0s–2.5s rewind sweep so Ani consistently faces left, paired with 7-frame Match-Cut alignment inside overflow-hidden containers.",
        "kr": "1.0~2.5초 되감기 시퀀스의 S03/S02 레이어에만 scaleX(-1)을 적용해 애니의 시선을 왼쪽으로 통일하고, 마지막 7프레임 매치컷으로 자연스럽게 연결했습니다."
      },
      "checkpoints": {
        "vi": [
          "Tạo hình Ani 3D khóa theo Turnaround & Poses gốc",
          "Lớp chữ 도와줘! & ◀◀ REW tách biệt tuyệt đối, không bị flip",
          "S01→S02 giảm chấn sóng & crossfade 7 frames mượt"
        ],
        "en": [
          "3D Ani locked to canonical Turnaround & Poses sheets",
          "도와줘! & ◀◀ REW overlays strictly isolated from horizontal flip",
          "7-frame soft crossfade & wave damping from S01 into S02"
        ],
        "kr": [
          "원본 턴어라운드 & 포즈 시트 기반 3D 애니 고정",
          "도와줘! & ◀◀ REW 오버레이 좌우 반전 완전 배제",
          "S01→S02 7프레임 크로스페이드 & 파동 감쇠 적용"
        ]
      }
    },
    {
      "id": "02",
      "category": {
        "vi": "TYPOGRAPHY & 2.5D CTA",
        "en": "GAME TYPOGRAPHY & 2.5D OCEAN CTA",
        "kr": "게임 타이포 & 2.5D 오션 CTA"
      },
      "title": {
        "vi": "Font Thật ONE Mobile POP & SundayTozB Đa Lớp",
        "en": "Authentic Korean Game Fonts & 2.5D Marine Button",
        "kr": "원본 게임 폰트 & 2.5D 해양 베젤 CTA"
      },
      "description": {
        "vi": "Sử dụng ONE Mobile POP OTF cho toàn bộ chữ/số tiếng Anh (FAIL, REW, O₂) và SundayTozB kèm viền sáng ngoài cùng cho chữ Hàn (도와줘!, 도/와/줘, 도와주기), đặt trên nút biển cả 2.5D có sóng động và vỏ sò.",
        "en": "Uses ONE Mobile POP OTF for English/numeric HUDs (FAIL, REW, O₂) and rounded SundayTozB with bright outer halo strokes for Korean callouts (도와줘!, 도/와/줘, 도와주기), anchored on a 2.5D animated ocean pill button.",
        "kr": "영문/숫자 HUD(FAIL, REW, O₂)에 ONE Mobile POP OTF를, 한글 콜아웃(도와줘!, 도/와/줘, 도와주기)에 밝은 외곽선 헤일로가 적용된 선데이토즈B를 사용하고 2.5D 오션 CTA 버튼을 구현했습니다."
      },
      "checkpoints": {
        "vi": [
          "Quỹ đạo xoáy 도/와/줘 khóa nhịp sét đánh 2.25s",
          "Nút 도와주기 có gợn sóng SVG, shimmer quét chéo & 5 phụ kiện biển",
          "Toàn bộ khung badge & bảng gameplay bo tròn đồng bộ"
        ],
        "en": [
          "Vortex-orbiting 도/와/줘 synced to 2.25s lightning strike",
          "Ocean CTA features animated waves, diagonal shimmer & marine SVGs",
          "All badges and gameplay containers uniformly rounded"
        ],
        "kr": [
          "2.25초 번개 타이밍에 맞춘 도/와/줘 소용돌이 궤도",
          "애니메이션 파도·쉬머·불가사리/소라 SVG가 포함된 CTA",
          "모든 배지 및 게임플레이 프레임 라운드 통일"
        ]
      }
    },
    {
      "id": "03",
      "category": {
        "vi": "KIỂM ĐỊNH TỰ ĐỘNG",
        "en": "9:16 SAFE-ZONE & AUDIO GATES",
        "kr": "9:16 세이프존 & 오디오 검증"
      },
      "title": {
        "vi": "Khóa Cứng Safe Zone [80, 140, 960, 1580]",
        "en": "Strict 9:16 Safe-Zone Clamping & DOM Probe",
        "kr": "9:16 세이프존 클램핑 & DOM 자동 검수"
      },
      "description": {
        "vi": "Mọi phần tử UI, chữ xoay và logo đều đi qua clampToSafeZone('9:16'), được script DOM QA kiểm tra 9 frame trọng yếu với kết quả 0 vi phạm Safe Zone, 0 tràn viền, 0 đè chữ.",
        "en": "Every UI badge, orbiting character, and logo passes through clampToSafeZone('9:16') and is verified across 9 key frames by an automated DOM probe with 0 violations.",
        "kr": "모든 UI 배지, 회전 텍스트, 로고에 clampToSafeZone('9:16')을 적용하고 9개 핵심 프레임 DOM 프로브로 0위반을 검증했습니다."
      },
      "checkpoints": {
        "vi": [
          "0 vi phạm Safe Zone trên TikTok / Reels / Shorts",
          "0 lỗi TypeScript (npx tsc --noEmit)",
          "Đạt chuẩn Audio Gatekeeper (AAC 48kHz, multi-track mix)"
        ],
        "en": [
          "0 Safe-Zone violations across TikTok / Reels / Shorts",
          "0 TypeScript errors (npx tsc --noEmit)",
          "Passed Audio Gatekeeper (AAC 48kHz, multi-track mix)"
        ],
        "kr": [
          "틱톡/릴스/쇼츠 세이프존 위반 0건",
          "TypeScript 타입 체크 통과",
          "오디오 게이트키퍼 통과 (AAC 48kHz 멀티트랙 믹스)"
        ]
      }
    }
  ],
  "characterCastRigs": [
    {
      "id": "hero-turnaround",
      "name": {
        "vi": "Ani — Bảng Xoay 3 Góc (3-View Turnaround)",
        "en": "Ani — 3-View Turnaround Sheet",
        "kr": "애니 — 3면 턴어라운드 시트"
      },
      "roleTag": {
        "vi": "SHEET 01 // 3-VIEW TURNAROUND",
        "en": "SHEET 01 // 3-VIEW TURNAROUND",
        "kr": "SHEET 01 // 3-VIEW TURNAROUND"
      },
      "fileName": "CHAR_Ani_3D_Turnaround.png",
      "fileSize": "6.1 MB",
      "ratio": "16:9",
      "svgUrl": "/characters/WemadeAnipang3/CHAR_Ani_3D_Turnaround.png",
      "viewBox": "0 0 2720 1530",
      "specs": {
        "vi": {
          "structure": "Chính diện, 3/4 và góc nghiêng — Mũ bơi chấm bi hồng + áo bơi nơ hồng khóa chuẩn 3D",
          "metrics": "2720×1530 px • Tỷ lệ 16:9 Widescreen Sheet",
          "ratioBreakdown": "Đầu : Thân ≈ 1:1.25 • Tai thỏ dài cân đối",
          "groundContact": "Khóa trục tiếp đất & đồng hướng mặt quay trái toàn bộ Cold Open"
        },
        "en": {
          "structure": "Front, 3/4, and side orthographic turnaround — Polka-dot swim cap + pink bow swimsuit locked",
          "metrics": "2720×1530 px • 16:9 Widescreen Sheet",
          "ratioBreakdown": "Head : Body ≈ 1:1.25 • Balanced bunny ear silhouette",
          "groundContact": "Locked baseline & left-facing orientation across Cold Open Rewind"
        },
        "kr": {
          "structure": "정면, 3/4, 측면 3면 턴어라운드 — 도트 수영모 & 핑크 리본 수영복 3D 고정",
          "metrics": "2720×1530 px • 16:9 와이드 시트",
          "ratioBreakdown": "머리 : 몸통 ≈ 1:1.25 • 균형 잡힌 토끼 귀 실루엣",
          "groundContact": "기준 지면 접지 및 콜드 오픈 좌측 시선 일관성 고정"
        }
      }
    },
    {
      "id": "hero-expressions",
      "name": {
        "vi": "Ani — Bảng 4 Biểu Cảm (Expressions)",
        "en": "Ani — 4-Expression Sheet",
        "kr": "애니 — 4종 표정 시트"
      },
      "roleTag": {
        "vi": "SHEET 02 // 4 EXPRESSIONS",
        "en": "SHEET 02 // 4 EXPRESSIONS",
        "kr": "SHEET 02 // 4 EXPRESSIONS"
      },
      "fileName": "CHAR_Ani_3D_Expressions.png",
      "fileSize": "9.3 MB",
      "ratio": "1:1",
      "svgUrl": "/characters/WemadeAnipang3/CHAR_Ani_3D_Expressions.png",
      "viewBox": "0 0 2048 2048",
      "specs": {
        "vi": {
          "structure": "4 trạng thái biểu cảm: Vui vẻ, Hoảng loạn, Nín thở dưới nước, Khóc cầu cứu",
          "metrics": "2048×2048 px • Tâm mặt S05 (46.5%, 43.5%)",
          "ratioBreakdown": "Lưới 2×2 đồng nhất ánh sáng & chất liệu nhựa mờ 3D",
          "groundContact": "Khóa cấu trúc gương mặt không lệch nét giữa các cảnh AI"
        },
        "en": {
          "structure": "4 locked facial states: Happy, Panicked, Breath-holding underwater, Crying for help",
          "metrics": "2048×2048 px • S05 Face Anchor (46.5%, 43.5%)",
          "ratioBreakdown": "2×2 grid with uniform 3D matte-clay lighting & shading",
          "groundContact": "Zero facial drift across AI motion plate transitions"
        },
        "kr": {
          "structure": "4종 고정 표정 세트: 기쁨, 당황, 수중 숨참기, 울며 구조 요청",
          "metrics": "2048×2048 px • S05 얼굴 앵커 (46.5%, 43.5%)",
          "ratioBreakdown": "2×2 그리드 균일 3D 매트 라이팅 & 셰이딩",
          "groundContact": "AI 모션 플레이트 전환 간 얼굴 일관성 유지"
        }
      }
    },
    {
      "id": "hero-pose",
      "name": {
        "vi": "Ani — Bảng 4 Tư Thế Hành Động (Poses)",
        "en": "Ani — 4-Action Pose Sheet",
        "kr": "애니 — 4종 액션 포즈 시트"
      },
      "roleTag": {
        "vi": "SHEET 03 // 4 ACTION POSES",
        "en": "SHEET 03 // 4 ACTION POSES",
        "kr": "SHEET 03 // 4 ACTION POSES"
      },
      "fileName": "CHAR_Ani_3D_Poses.png",
      "fileSize": "6.7 MB",
      "ratio": "1:1",
      "svgUrl": "/characters/WemadeAnipang3/CHAR_Ani_3D_Poses.png",
      "viewBox": "0 0 2048 2048",
      "specs": {
        "vi": {
          "structure": "4 tư thế hành động: Thư giãn trên phao, Hoảng loạn trên phao, Chìm với tay, Chắp tay cầu cứu",
          "metrics": "2048×2048 px • Tâm xoáy S02 (540px, 1280px)",
          "ratioBreakdown": "Cold Open 2.5s → S01 2.5s → S02 5.0s → S03 12.0s → S04 2.5s → S05 5.5s",
          "groundContact": "Giữ nguyên tỷ lệ phao bơi sọc trắng hồng & phụ kiện xuyên suốt 30s"
        },
        "en": {
          "structure": "4 dynamic poses: Relaxing on swim ring, Panicking on ring, Sinking reaching out, Pleading underwater",
          "metrics": "2048×2048 px • S02 Vortex Anchor (540px, 1280px)",
          "ratioBreakdown": "Cold Open 2.5s → S01 2.5s → S02 5.0s → S03 12.0s → S04 2.5s → S05 5.5s",
          "groundContact": "Preserves striped pink swim-ring proportions across full 30s spot"
        },
        "kr": {
          "structure": "4종 액션 포즈: 튜브 위 휴식, 튜브 위 당황, 수중 구조 손짓, 두 손 모아 애원",
          "metrics": "2048×2048 px • S02 소용돌이 앵커 (540px, 1280px)",
          "ratioBreakdown": "콜드 오픈 2.5s → S01 2.5s → S02 5.0s → S03 12.0s → S04 2.5s → S05 5.5s",
          "groundContact": "30초 전체 구간 핑크 스트라이프 튜브 및 비율 고정"
        }
      }
    }
  ],
  "architecture": {
    "visualTrack": {
      "tool": "AI Motion Plates + Wemade Play Original Assets",
      "role": {
        "vi": "Sinh 4 clip chuyển động nhân vật & thời tiết (1080×1920) từ keyframe Ani khóa tạo hình, kết hợp 12s gameplay capture và bộ font/logo gốc.",
        "en": "Generates 4 vertical motion plates (1080×1920) from locked Ani keyframes, paired with 12s gameplay capture and official Wemade Play fonts/BI.",
        "kr": "고정 애니 키프레임에서 4개의 세로 모션 클립(1080×1920)을 생성하고 12초 게임플레이 및 공식 폰트/BI를 결합합니다."
      }
    },
    "codeTrack": {
      "tool": "Remotion 4.x + TypeScript + Automated DOM Probe",
      "role": {
        "vi": "Lắp ráp timeline 900 frames @ 30fps, Match-Cut Cold Open, kẹp Safe Zone 9:16, dựng nút CTA 2.5D bằng SVG và mix 5 lớp âm thanh.",
        "en": "Assembles the 900-frame @ 30fps timeline, Cold Open Match-Cut, 9:16 Safe-Zone clamping, procedural 2.5D Ocean CTA, and 5-layer audio mix.",
        "kr": "900프레임 @ 30fps 타임라인, 콜드 오픈 매치컷, 9:16 세이프존 클램핑, 2.5D 오션 CTA 및 5레이어 오디오 믹싱을 코드로 제어합니다."
      }
    },
    "guardrails": [
      "9:16 Safe Zone [80, 140, 960, 1580] enforced via clampToSafeZone",
      "Automated DOM Bounding-Box QA (0 violations across 9 key frames)",
      "Audio Gatekeeper Verified (AAC 48kHz, non-silent multi-track mix)",
      "Zero Character Drift: Cold Open horizontal flip isolated to video layers"
    ]
  },
  "pipelineRunbook": {
    "sectionBadge": "ANIPANG 3 // PIPELINE RUNBOOK",
    "snippets": [
      {
        "id": "qa-probe",
        "filePath": "projects/wemade-anipang3/scripts/qa_anipang3_layout.mjs",
        "language": "bash",
        "title": {
          "vi": "Kiểm định Safe Zone & Không Đè Chữ (DOM Probe)",
          "en": "Automated 9:16 Safe-Zone & Non-Overlap DOM Probe",
          "kr": "9:16 세이프존 & 겹침 방지 자동 DOM 검수"
        },
        "code": "npx tsc --noEmit && node projects/wemade-anipang3/scripts/qa_anipang3_layout.mjs"
      },
      {
        "id": "render-master",
        "filePath": "projects/wemade-anipang3/compositions/Anipang3WaterAd.tsx",
        "language": "bash",
        "title": {
          "vi": "Render Master MP4 30s (1080×1920 @ 30fps)",
          "en": "Render 30s Master MP4 (1080×1920 @ 30fps)",
          "kr": "30초 마스터 MP4 렌더링 (1080×1920 @ 30fps)"
        },
        "code": "npx remotion render src/index.ts Anipang3WaterAd projects/wemade-anipang3/handover/anipang3_water_ad_30s.mp4 --codec=h264 --pixel-format=yuv420p"
      }
    ]
  },
  "sceneMatrix": [
    {
      "cutNumber": "CUT 00",
      "frameRange": "Frame 0 - 75 (0.0s – 2.5s)",
      "title": {
        "vi": "Cold Open: 도와줘! & Tua Ngược Đồng Hướng",
        "en": "Cold Open: 도와줘! Hook & Flip-Matched Rewind",
        "kr": "콜드 오픈: 도와줘! 훅 & 시선 통일 되감기"
      },
      "visualPrompt": "Tight close-up on crying Ani pulling back with rounded pill badge 도와줘! (SundayTozB + bright halo), followed by 3x15f reverse sweep S05→S03→S02.",
      "koreanDialogue": "도와줘! / ◀◀ REW",
      "translation": {
        "vi": "Cứu với! / Tua ngược",
        "en": "Help me! / Rewind",
        "kr": "도와줘! / 되감기"
      },
      "remotionPhysics": "Cubic pull-back 2.05→1.04 + scaleX(-1) on S03/S02 + 7f Match-Cut + 3f ShutterFlash"
    },
    {
      "cutNumber": "CUT 01",
      "frameRange": "Frame 75 - 150 (2.5s – 5.0s)",
      "title": {
        "vi": "S01: Biển Nắng & Logo ANIPANG 3",
        "en": "S01: Sunny Sea & Enlarged ANIPANG 3 Logo",
        "kr": "S01: 맑은 바다 & ANIPANG 3 로고"
      },
      "visualPrompt": "Happy Ani bobbing in pink swim ring on sparkling tropical ocean with 520px ANIPANG 3 logo.",
      "koreanDialogue": "ANIPANG 3 Season 4",
      "translation": {
        "vi": "Anipang 3 Mùa 4",
        "en": "Anipang 3 Season 4",
        "kr": "애니팡3 시즌4"
      },
      "remotionPhysics": "Sine wave float + wave damping (68-82f) + 7-frame soft crossfade into S02"
    },
    {
      "cutNumber": "CUT 02",
      "frameRange": "Frame 150 - 300 (5.0s – 10.0s)",
      "title": {
        "vi": "S02: Chuyển Giao Thời Tiết → Xoáy Nước",
        "en": "S02: Weather Transition → Lightning Whirlpool",
        "kr": "S02: 날씨 전환 → 번개 소용돌이"
      },
      "visualPrompt": "Sunny sky darkens with storm clouds, lightning strikes at 2.25s, violent whirlpool spins around Ani.",
      "koreanDialogue": "도 / 와 / 줘",
      "translation": {
        "vi": "Cứu / với / nhé",
        "en": "Help / me / please",
        "kr": "도 / 와 / 줘"
      },
      "remotionPhysics": "Late suction zoom 1.0→1.26 (f66-f140) + HandheldShake + Safe-Zone clamped orbit chars"
    },
    {
      "cutNumber": "CUT 03",
      "frameRange": "Frame 300 - 660 (10.0s – 22.0s)",
      "title": {
        "vi": "S03: Bảng Giải Đố Dưới Nước & Áp Lực O₂",
        "en": "S03: Underwater Puzzle Board & 3s O₂ Pressure",
        "kr": "S03: 수중 퍼즐 보드 & 3초 O₂ 압박"
      },
      "visualPrompt": "Dual-pass 12s underwater loop behind 780x780 gameplay board; rising bubbles & red heartbeat vignette in final 3s.",
      "koreanDialogue": "O₂ 12s → 0s",
      "translation": {
        "vi": "Ô-xy 12 giây → 0 giây",
        "en": "O₂ 12s → 0s",
        "kr": "산소 12초 → 0초"
      },
      "remotionPhysics": "0.64x dual-pass loop + cardiac lub-dub pulse + 26 rising bubbles + muffled audio crossfade"
    },
    {
      "cutNumber": "CUT 04",
      "frameRange": "Frame 660 - 735 (22.0s – 24.5s)",
      "title": {
        "vi": "S04: Dấu FAIL Dập Mạnh & Block Rơi",
        "en": "S04: FAIL Rubber-Stamp Slam & Falling Blocks",
        "kr": "S04: FAIL 스탬프 강타 & 블록 낙하"
      },
      "visualPrompt": "7 animal puzzle blocks burst downward from the board as rounded red FAIL stamp slams onto screen.",
      "koreanDialogue": "FAIL",
      "translation": {
        "vi": "THẤT BẠI",
        "en": "FAIL",
        "kr": "실패"
      },
      "remotionPhysics": "Remotion spring(3.2→1, stiffness:220) + decaying screen shake + 490px/s² block gravity"
    },
    {
      "cutNumber": "CUT 05",
      "frameRange": "Frame 725 - 900 (24.5s – 30.0s)",
      "title": {
        "vi": "S05: End Card Ani Khóc & Nút CTA Biển Cả 2.5D",
        "en": "S05: Crying Ani End Card & 2.5D Ocean CTA",
        "kr": "S05: 울고 있는 애니 & 2.5D 오션 CTA"
      },
      "visualPrompt": "10f crossfade into crying Ani underwater, 550px ANIPANG 3 logo below folded hands, 2.5D ocean CTA button.",
      "koreanDialogue": "도와주기",
      "translation": {
        "vi": "Cứu Ani ngay",
        "en": "Rescue Now",
        "kr": "도와주기"
      },
      "remotionPhysics": "Slow push-in 1.0→1.18 + SVG wave ripples + diagonal shimmer + heartbeat CTA pulse"
    }
  ],
  "behindTheSeams": [
    {
      "folder": "01 · AI Video Plates & Gameplay",
      "title": {
        "vi": "01 · Video Thành Phần AI & Gameplay",
        "en": "01 · AI Video Plates & Gameplay",
        "kr": "01 · AI 비디오 클립 & 게임플레이"
      },
      "items": [
        {
          "src": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/behind_the_seams/weave_media/s01_sunny_sea.mp4",
          "label": "S01 SUNNY SEA (4.0s)",
          "type": "video"
        },
        {
          "src": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/behind_the_seams/weave_media/s02_whirlpool.mp4",
          "label": "S02 WEATHER → WHIRLPOOL (5.0s)",
          "type": "video"
        },
        {
          "src": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/behind_the_seams/weave_media/s03_underwater.mp4",
          "label": "S03 UNDERWATER LOOP (4.0s)",
          "type": "video"
        },
        {
          "src": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/behind_the_seams/weave_media/s05_endcard.mp4",
          "label": "S05 ENDCARD CRYING ANI (4.0s)",
          "type": "video"
        },
        {
          "src": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/behind_the_seams/weave_media/gameplay_board_12s.mp4",
          "label": "GAMEPLAY BOARD 12S CAPTURE",
          "type": "video"
        }
      ]
    },
    {
      "folder": "02 · Safe-Zone & Match-Cut QA Sheets",
      "title": {
        "vi": "02 · Bảng Kiểm Định Safe-Zone & Match-Cut",
        "en": "02 · Safe-Zone & Match-Cut QA Sheets",
        "kr": "02 · 세이프존 & 매치컷 QA 시트"
      },
      "items": [
        {
          "src": "/assets/wemade-anipang3/behind_the_seams/qa_sheets/qa_contact_sheet_safezone.jpg",
          "label": "SAFE-ZONE 9:16 AUDIT (0 VIOLATIONS)",
          "type": "image"
        },
        {
          "src": "/assets/wemade-anipang3/behind_the_seams/qa_sheets/qa_matchcut_sheet.jpg",
          "label": "COLD OPEN FLIP & MATCH-CUT SHEET",
          "type": "image"
        },
        {
          "src": "/assets/wemade-anipang3/behind_the_seams/qa_sheets/contact_sheet.png",
          "label": "KEYFRAME OVERVIEW 4×2",
          "type": "image"
        }
      ]
    }
  ],
  "productionBlueprint": {
    "sectionTitle": {
      "vi": "Bản Thiết Kế Phân Cảnh (S01 – S05)",
      "en": "Production Storyboard Blueprint (S01 – S05)",
      "kr": "프로덕션 스토리보드 청사진 (S01 – S05)"
    },
    "subtitle": {
      "vi": "5 keyframe chuẩn hóa tỷ lệ dọc 9:16 từ biển nắng đến giải cứu thất bại và End Card CTA.",
      "en": "5 vertical 9:16 keyframes spanning sunny opening, storm whirlpool, underwater puzzle, FAIL slam, and End Card.",
      "kr": "맑은 바다 오프닝부터 폭풍 소용돌이, 수중 퍼즐, 실패 스탬프, 엔드카드까지 9:16 세로 키프레임 5종."
    },
    "pdfLabel": {
      "vi": "Tải Content Brief PDF",
      "en": "Download Content Brief PDF",
      "kr": "콘텐츠 브리프 PDF 다운로드"
    },
    "scenes": [
      {
        "id": "01",
        "tabLabel": "S01 · SUNNY",
        "phaseTag": {
          "vi": "MỞ ĐẦU TƯƠI SÁNG",
          "en": "BRIGHT TROPICAL HOOK",
          "kr": "트로피컬 오프닝"
        },
        "title": {
          "vi": "S01 · Biển Nắng & Logo ANIPANG 3",
          "en": "S01 · Sunny Sea & ANIPANG 3 Logo",
          "kr": "S01 · 맑은 바다 & 로고"
        },
        "timecode": "075 – 150 (2.5s @ 30fps)",
        "plateImageUrl": "/storyboard/wemade-anipang3/s01_sunny_sea.jpg",
        "ratioTag": "RATIO: 9:16 VERTICAL",
        "sourceTag": "AI MOTION PLATE / 30FPS",
        "voiceover": {
          "kr": "ANIPANG 3 Season 4",
          "en": "Sunny tropical calm before the storm",
          "vn": "Biển nắng yên bình trước cơn bão"
        },
        "visualActing": {
          "vi": "Ani vui vẻ nhún nhẹ trên phao hồng dưới ánh nắng.",
          "en": "Ani happily bobs on pink striped swim ring under bright sunshine.",
          "kr": "맑은 햇살 아래 핑크 튜브를 타고 즐겁게 떠 있는 애니."
        },
        "motionSpecs": {
          "vi": "Sóng lắc nhẹ + giảm chấn ở 8f cuối để crossfade 7f vào S02.",
          "en": "Sine wave float + 8f end damping into 7f soft crossfade to S02.",
          "kr": "사인파 부유 모션 + 마지막 8프레임 감쇠로 S02와 7프레임 크로스페이드."
        },
        "audioSfxCue": {
          "vi": "Nhạc intro vui tươi + tiếng sóng biển dịu nhẹ.",
          "en": "Upbeat intro BGM + gentle ocean wave ambience.",
          "kr": "경쾌한 인트로 BGM + 잔잔한 파도 소리."
        }
      },
      {
        "id": "02",
        "tabLabel": "S02 · VORTEX",
        "phaseTag": {
          "vi": "BIẾN CỐ THỜI TIẾT",
          "en": "WEATHER TRANSITION",
          "kr": "기상 악화 전환"
        },
        "title": {
          "vi": "S02 · Mây Bão & Xoáy Nước Sấm Sét",
          "en": "S02 · Storm Clouds & Lightning Whirlpool",
          "kr": "S02 · 먹구름 & 번개 소용돌이"
        },
        "timecode": "150 – 300 (5.0s @ 30fps)",
        "plateImageUrl": "/storyboard/wemade-anipang3/s02_whirlpool.jpg",
        "ratioTag": "RATIO: 9:16 VERTICAL",
        "sourceTag": "WEATHER MORPH / 30FPS",
        "voiceover": {
          "kr": "도 / 와 / 줘!",
          "en": "Help me!",
          "vn": "Cứu với!"
        },
        "visualActing": {
          "vi": "Trời chuyển tối sầm, tia sét đánh ở 2.25s, xoáy nước cuộn xiết quanh Ani.",
          "en": "Sky darkens rapidly, lightning strikes at 2.25s, violent vortex erupts around Ani.",
          "kr": "하늘이 급격히 어두워지고 2.25초 번개와 함께 거센 소용돌이가 애니를 감쌉니다."
        },
        "motionSpecs": {
          "vi": "Zoom cận 1.0→1.26 ở f66-f140 + 3 chữ SundayTozB viền sáng xoay trong Safe Zone.",
          "en": "1.0→1.26 late suction zoom (f66-f140) + Safe-Zone clamped orbiting Korean chars.",
          "kr": "후반부 1.0→1.26 줌인 + 세이프존 내 회전 한글 타이포."
        },
        "audioSfxCue": {
          "vi": "Darkness Suspense dâng mạnh ở 7.25s + tiếng sấm sét gốc.",
          "en": "Darkness Suspense BGM surge at 7.25s + native thunder/vortex SFX.",
          "kr": "7.25초 서스펜스 BGM 급상승 + 천둥/소용돌이 원음 SFX."
        }
      },
      {
        "id": "03",
        "tabLabel": "S03 · PUZZLE",
        "phaseTag": {
          "vi": "GAMEPLAY ÁP LỰC O₂",
          "en": "O₂ PRESSURE GAMEPLAY",
          "kr": "O₂ 압박 게임플레이"
        },
        "title": {
          "vi": "S03 · Giải Đố Dưới Nước & Đếm Ngược O₂",
          "en": "S03 · Underwater Puzzle & O₂ Countdown",
          "kr": "S03 · 수중 퍼즐 & O₂ 카운트다운"
        },
        "timecode": "300 – 660 (12.0s @ 30fps)",
        "plateImageUrl": "/storyboard/wemade-anipang3/s03_underwater.jpg",
        "ratioTag": "RATIO: 9:16 VERTICAL",
        "sourceTag": "GAMEPLAY COMPOSITE",
        "voiceover": {
          "kr": "O₂ 12s → 0s",
          "en": "12s Oxygen Countdown",
          "vn": "Đếm ngược 12 giây O₂"
        },
        "visualActing": {
          "vi": "Bảng xếp hình 780×780 chạy phía trên Ani đang vẫy tay cầu cứu dưới đáy biển.",
          "en": "780×780 match-3 board plays above frantic Ani waving underwater.",
          "kr": "구조를 요청하는 애니 위에서 780×780 매치3 퍼즐 보드가 진행됩니다."
        },
        "motionSpecs": {
          "vi": "3 giây cuối (19s–22s) nổi viền đỏ nhịp tim + 26 bọt khí dâng dày.",
          "en": "Final 3s (19s–22s) cardiac lub-dub red pulse + 26 rising suffocation bubbles.",
          "kr": "마지막 3초 심장 박동 레드 펄스 + 26개 수중 기포 상승."
        },
        "audioSfxCue": {
          "vi": "BGM duck về 0.22 nhường tiếng gameplay, lọc lowpass ngạt thở ở 3s cuối.",
          "en": "BGM ducks to 0.22 for puzzle audio, lowpass muffled suffocation at final 3s.",
          "kr": "퍼즐 사운드를 위해 BGM 덕킹 + 마지막 3초 로우패스 질식 효과."
        }
      },
      {
        "id": "04",
        "tabLabel": "S04 · FAIL",
        "phaseTag": {
          "vi": "CAO TRÀO THẤT BẠI",
          "en": "FAIL CLIMAX",
          "kr": "실패 클라이맥스"
        },
        "title": {
          "vi": "S04 · Con Dấu FAIL & Block Rơi Xuống Nước",
          "en": "S04 · FAIL Stamp Slam & Falling Blocks",
          "kr": "S04 · FAIL 스탬프 & 블록 낙하"
        },
        "timecode": "660 – 735 (2.5s @ 30fps)",
        "plateImageUrl": "/storyboard/wemade-anipang3/s04_fail_slam.png",
        "ratioTag": "RATIO: 9:16 VERTICAL",
        "sourceTag": "REMOTION PHYSICS",
        "voiceover": {
          "kr": "FAIL!",
          "en": "FAIL!",
          "vn": "THẤT BẠI!"
        },
        "visualActing": {
          "vi": "Hết O₂, 7 block thú văng từ đáy bảng game xuống nước kèm con dấu FAIL đỏ rực.",
          "en": "O₂ hits 0s, 7 animal blocks burst from the board as rounded FAIL stamp slams in.",
          "kr": "산소 고갈과 함께 7개 동물 블록이 낙하하고 둥근 FAIL 스탬프가 강타합니다."
        },
        "motionSpecs": {
          "vi": "Spring scale 3.2→1.0 + rung màn hình tắt dần + trọng lực 490px/s².",
          "en": "Spring scale 3.2→1.0 + decaying screen shake + 490px/s² block gravity.",
          "kr": "스프링 스케일 3.2→1.0 + 감쇠 셰이크 + 블록 중력 낙하."
        },
        "audioSfxCue": {
          "vi": "Tiếng va đập trầm fail_impact.wav + bọt nước + BGM bùng lên 0.65.",
          "en": "Deep fail_impact.wav thud + bubble plops + BGM surge to 0.65.",
          "kr": "묵직한 타격음 fail_impact.wav + 물방울 SFX + BGM 급상승."
        }
      },
      {
        "id": "05",
        "tabLabel": "S05 · CTA",
        "phaseTag": {
          "vi": "KÊU GỌI HÀNH ĐỘNG",
          "en": "2.5D OCEAN END CARD",
          "kr": "2.5D 오션 엔드카드"
        },
        "title": {
          "vi": "S05 · Ani Khóc & Nút Biển Cả 도와주기",
          "en": "S05 · Crying Ani & 2.5D Ocean CTA (도와주기)",
          "kr": "S05 · 울고 있는 애니 & 도와주기 CTA"
        },
        "timecode": "725 – 900 (5.5s @ 30fps)",
        "plateImageUrl": "/storyboard/wemade-anipang3/s05_endcard.jpg",
        "ratioTag": "RATIO: 9:16 VERTICAL",
        "sourceTag": "SVG 2.5D / REMOTION",
        "voiceover": {
          "kr": "도와주기",
          "en": "Rescue Ani Now",
          "vn": "Giải cứu Ani ngay"
        },
        "visualActing": {
          "vi": "Máy quay tiến chậm vào Ani chắp tay khóc; logo 550px và nút CTA biển cả nổi lên bên dưới.",
          "en": "Slow push-in toward crying Ani; 550px logo and 2.5D ocean CTA rise cleanly below her hands.",
          "kr": "두 손을 모으고 우는 애니를 클로즈업하며 550px 로고와 2.5D 해양 CTA가 등장합니다."
        },
        "motionSpecs": {
          "vi": "Crossfade 10f + nhún nhịp tim CTA + sóng SVG & vệt sáng shimmer quét chéo.",
          "en": "10f crossfade + CTA heartbeat pulse + animated SVG waves & diagonal shimmer.",
          "kr": "10프레임 크로스페이드 + CTA 심장 박동 펄스 + 파도·쉬머 애니메이션."
        },
        "audioSfxCue": {
          "vi": "BGM bi thương cao trào rồi fade-out mượt ở 15f cuối.",
          "en": "Emotional BGM sustain followed by smooth 15f fade-out at 30.0s.",
          "kr": "감정선 BGM 유지 후 30.0초 지점 15프레임 페이드아웃."
        }
      }
    ]
  },
  "components": [
    {
      "name": "Anipang3WaterAd.tsx",
      "category": "Kinetic UI",
      "role": {
        "vi": "Composition chính 900 frames @ 30fps điều phối Cold Open, 5 phân cảnh, SFX/BGM và Safe Zone.",
        "en": "Master 900-frame @ 30fps composition orchestrating Cold Open, 5 scenes, audio mix, and Safe Zone.",
        "kr": "콜드 오픈, 5개 씬, 오디오 믹스, 세이프존을 통합 제어하는 900프레임 마스터 컴포지션."
      },
      "techStack": "Remotion 4.x / React / TypeScript"
    },
    {
      "name": "OceanCtaButton",
      "category": "Kinetic UI",
      "role": {
        "vi": "Nút CTA biển cả 2.5D viền vàng bevel, sóng SVG động, shimmer quét chéo và phụ kiện vỏ sò/sao biển.",
        "en": "2.5D metallic gold ocean pill CTA with animated SVG waves, diagonal shimmer, and marine ornaments.",
        "kr": "애니메이션 파도, 쉬머, 불가사리/조개 SVG가 적용된 2.5D 골드 베젤 오션 CTA 버튼."
      },
      "techStack": "Procedural SVG / Remotion Interpolate"
    },
    {
      "name": "ColdOpenRewind",
      "category": "Kinetic UI",
      "role": {
        "vi": "Xử lý hook 도와줘! 0–1s, tua ngược S05→S03→S02 có flip scaleX(-1) đồng hướng Ani và Match-Cut.",
        "en": "Handles 0–1s 도와줘! hook and S05→S03→S02 rewind with targeted scaleX(-1) flip and Match-Cut.",
        "kr": "0~1초 도와줘! 훅 및 좌우 반전·매치컷이 적용된 S05→S03→S02 되감기 시퀀스."
      },
      "techStack": "Remotion Freeze / CSS Transforms"
    },
    {
      "name": "OxygenGauge & SuffocationOverlay",
      "category": "HUD",
      "role": {
        "vi": "Thanh đếm ngược O₂ bo tròn + hiệu ứng ngạt thở nhịp tim lub-dub và 26 bọt khí.",
        "en": "Rounded O₂ countdown HUD with cardiac lub-dub alarm vignette and 26 rising bubbles.",
        "kr": "라운드 O₂ 카운트다운 HUD 및 심장 박동 질식 비네트·기포 레이어."
      },
      "techStack": "Remotion Spring / Tabular Numerals"
    },
    {
      "name": "safeZones.ts",
      "category": "Audio/Adapter",
      "role": {
        "vi": "Chuẩn hóa tọa độ Safe Zone 9:16 [80, 140, 960, 1580] cho toàn bộ chữ, logo và CTA.",
        "en": "Canonical 9:16 Safe-Zone clamping engine [80, 140, 960, 1580] for all text, logos, and CTAs.",
        "kr": "모든 텍스트, 로고, CTA에 적용되는 표준 9:16 세이프존 클램핑 엔진."
      },
      "techStack": "Pure TypeScript Math"
    }
  ],
  "comparison": [
    {
      "criteria": {
        "vi": "Kiểm soát Safe Zone 9:16",
        "en": "9:16 Safe-Zone Enforcement",
        "kr": "9:16 세이프존 준수"
      },
      "traditionalAe": "Căn mắt thủ công trên guide PNG, dễ lệch khi đổi chữ/tỷ lệ",
      "videoAsCode": "Hàm clampToSafeZone() + DOM Probe tự động (0 vi phạm)"
    },
    {
      "criteria": {
        "vi": "Đổi Font & Style Chữ Đa Cảnh",
        "en": "Multi-Scene Typography & Stroke",
        "kr": "씬별 폰트 & 외곽선 변경"
      },
      "traditionalAe": "Chỉnh tay từng layer text qua nhiều precomp",
      "videoAsCode": "SVG paintOrder đa lớp + @font-face cập nhật tức thì"
    },
    {
      "criteria": {
        "vi": "Đồng Bộ Nhịp Âm Thanh & Thời Tiết",
        "en": "Audio & Weather Beat Sync",
        "kr": "오디오 & 기상 비트 동기화"
      },
      "traditionalAe": "Kéo keyframe âm lượng thủ công khi thay clip nguồn",
      "videoAsCode": "Hàm volume() khóa trực tiếp theo frame tia sét & O₂"
    }
  ],
  "downloads": {
    "storyboardPdf": "/downloads/wemade-anipang3/wemade_anipang3_brief.pdf",
    "mp4Master": "https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev/wemade-anipang3/anipang3_water_ad_30s.mp4",
    "aeTrapConfig": {
      "title": {
        "vi": "Sẵn Sàng Xuất Bản & Tái Tạo Bằng Lệnh",
        "en": "Deterministic Video-as-Code Deliverable",
        "kr": "결정론적 Video-as-Code 납품 패키지"
      },
      "bodyText": {
        "vi": "Toàn bộ 30s quảng cáo Anipang 3 được kiểm chứng tự động cả Safe Zone lẫn Audio Gatekeeper, sẵn sàng thay clip hoặc nội địa hóa đa ngôn ngữ chỉ trong vài phút.",
        "en": "This 30s Anipang 3 performance ad is verified for both 9:16 Safe Zones and Audio Gatekeeper compliance, ready for rapid clip swaps or localization.",
        "kr": "30초 애니팡3 퍼포먼스 광고는 9:16 세이프존과 오디오 게이트키퍼 검증을 완료하여 클립 교체 및 다국어 현지화가 즉시 가능합니다."
      },
      "hireUrl": "https://github.com/wemade-play"
    }
  },
  "cliCommand": "npx remotion render src/index.ts Anipang3WaterAd out/anipang3_water_ad_30s.mp4 --codec=h264 --pixel-format=yuv420p",
  "createdAt": "2026-12-18"
};
