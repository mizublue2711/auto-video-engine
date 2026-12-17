import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';

/* ============================================================================
 * DATA CONTRACT (SSOT)
 * ============================================================================ */

export type PassageLayoutMode = 'tunnel' | 'ring' | 'helix';
export type PassageVideoPlaybackMode = 'proximity' | 'hover' | 'focus-only';

export interface PassageGalleryItem {
  id: string;
  title: string;
  subtitle?: string;
  tag?: string;
  imageUrl: string;
  videoUrl?: string;
  href?: string;
  external?: boolean;
  aspectRatio?: number;
}

export interface PassageGallery3DProps {
  items: PassageGalleryItem[];
  layout?: PassageLayoutMode;
  videoPlaybackMode?: PassageVideoPlaybackMode;
  videoActiveDistance?: number;
  maxConcurrentVideos?: number;
  progress?: number;
  scrollDriven?: boolean;
  scrollLengthVh?: number;
  inertia?: number;
  spacing?: number;
  verticalScatter?: number;
  cardScale?: number;
  cornerRadius?: number;
  bendingStrength?: number;
  cursorTilt?: number;
  floorReflection?: number;
  fogDensity?: number;
  vignette?: number;
  filmGrain?: number;
  backgroundColor?: string;
  reducedMotion?: boolean;
  onFocusChange?: (index: number | null, item: PassageGalleryItem | null) => void;
  onItemAction?: (item: PassageGalleryItem, index: number) => void;
  actionLabel?: string;
  hudBottomOffsetPx?: number;
  className?: string;
  style?: React.CSSProperties;
}

/* ============================================================================
 * INTERNAL MATH & LINEAR ALGEBRA (PLAIN FLOAT32, COLUMN-MAJOR)
 * ============================================================================ */

type Vec3 = [number, number, number];
type Mat4 = Float32Array;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function vec3Add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function vec3Sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vec3Scale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function vec3Dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vec3Cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function vec3Length(a: Vec3): number {
  return Math.hypot(a[0], a[1], a[2]);
}

function vec3Normalize(a: Vec3): Vec3 {
  const len = vec3Length(a);
  if (len < 1e-6) return [0, 0, 1];
  return [a[0] / len, a[1] / len, a[2] / len];
}

function vec3Lerp(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function mat4Create(): Mat4 {
  const m = new Float32Array(16);
  m[0] = 1;
  m[5] = 1;
  m[10] = 1;
  m[15] = 1;
  return m;
}

function mat4Perspective(out: Mat4, fovyRad: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1.0 / Math.tan(fovyRad * 0.5);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / Math.max(aspect, 0.001);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4LookAt(out: Mat4, eye: Vec3, target: Vec3, up: Vec3): Mat4 {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz);
  if (len < 1e-6) {
    zz = 1;
  } else {
    zx /= len;
    zy /= len;
    zz /= len;
  }

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz);
  if (len < 1e-6) {
    xx = 1;
    xy = 0;
    xz = 0;
  } else {
    xx /= len;
    xy /= len;
    xz /= len;
  }

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  out[0] = xx;
  out[1] = yx;
  out[2] = zx;
  out[3] = 0;
  out[4] = xy;
  out[5] = yy;
  out[6] = zy;
  out[7] = 0;
  out[8] = xz;
  out[9] = yz;
  out[10] = zz;
  out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

function mat4Multiply(out: Mat4, a: Mat4, b: Mat4): Mat4 {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

  for (let i = 0; i < 4; i++) {
    const b0 = b[i * 4];
    const b1 = b[i * 4 + 1];
    const b2 = b[i * 4 + 2];
    const b3 = b[i * 4 + 3];
    out[i * 4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  }
  return out;
}

function mat4Invert(out: Mat4, a: Mat4): boolean {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

  const b00 = a00 * a11 - a01 * a10;
  const b01 = a00 * a12 - a02 * a10;
  const b02 = a00 * a13 - a03 * a10;
  const b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11;
  const b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30;
  const b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30;
  const b09 = a21 * a32 - a22 * a31;
  const b10 = a21 * a33 - a23 * a31;
  const b11 = a22 * a33 - a23 * a32;

  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (Math.abs(det) < 1e-8) return false;
  det = 1.0 / det;

  out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
  out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
  out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
  out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
  out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
  out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
  out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
  out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
  out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
  out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
  out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
  out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
  out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
  out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
  out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
  out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
  return true;
}

function mat4FromBasis(
  out: Mat4,
  pos: Vec3,
  right: Vec3,
  up: Vec3,
  normal: Vec3,
  scaleX: number,
  scaleY: number
): Mat4 {
  out[0] = right[0] * scaleX;
  out[1] = right[1] * scaleX;
  out[2] = right[2] * scaleX;
  out[3] = 0;

  out[4] = up[0] * scaleY;
  out[5] = up[1] * scaleY;
  out[6] = up[2] * scaleY;
  out[7] = 0;

  out[8] = normal[0];
  out[9] = normal[1];
  out[10] = normal[2];
  out[11] = 0;

  out[12] = pos[0];
  out[13] = pos[1];
  out[14] = pos[2];
  out[15] = 1;
  return out;
}

function transformPointMat4(m: Mat4, p: Vec3): Vec3 {
  const x = p[0], y = p[1], z = p[2];
  const w = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
  return [
    (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
    (m[1] * x + m[5] * y + m[9] * z + m[13]) / w,
    (m[2] * x + m[6] * y + m[10] * z + m[14]) / w,
  ];
}

function deterministicScatter(index: number): number {
  const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

/* ============================================================================
 * COLOR TOKEN PARSING (CSS VARIABLES + FALLBACKS)
 * ============================================================================ */

function parseCssColorToRGBA(raw: string, fallback: [number, number, number, number]): [number, number, number, number] {
  const str = raw.trim();
  if (!str) return fallback;

  if (str.startsWith('#')) {
    const hex = str.slice(1);
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16) / 255;
      const g = parseInt(hex[1] + hex[1], 16) / 255;
      const b = parseInt(hex[2] + hex[2], 16) / 255;
      if (!Number.isNaN(r + g + b)) return [r, g, b, 1];
    } else if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16) / 255;
      const g = parseInt(hex.slice(2, 4), 16) / 255;
      const b = parseInt(hex.slice(4, 6), 16) / 255;
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      if (!Number.isNaN(r + g + b + a)) return [r, g, b, a];
    }
  }

  const rgbaMatch = str.match(/rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
  if (rgbaMatch) {
    const r = clamp(parseFloat(rgbaMatch[1]) / 255, 0, 1);
    const g = clamp(parseFloat(rgbaMatch[2]) / 255, 0, 1);
    const b = clamp(parseFloat(rgbaMatch[3]) / 255, 0, 1);
    const a = rgbaMatch[4] !== undefined ? clamp(parseFloat(rgbaMatch[4]), 0, 1) : 1;
    if (!Number.isNaN(r + g + b + a)) return [r, g, b, a];
  }

  return fallback;
}

function resolveTokenColor(
  el: HTMLElement | null,
  varName: string,
  explicitOverride: string | undefined,
  fallbackHex: string,
  fallbackRgba: [number, number, number, number]
): [number, number, number, number] {
  if (explicitOverride && !explicitOverride.trim().startsWith('var(')) {
    return parseCssColorToRGBA(explicitOverride, fallbackRgba);
  }
  if (el && typeof window !== 'undefined') {
    const computed = window.getComputedStyle(el).getPropertyValue(varName);
    if (computed && computed.trim()) {
      return parseCssColorToRGBA(computed, fallbackRgba);
    }
  }
  return parseCssColorToRGBA(fallbackHex, fallbackRgba);
}

/* ============================================================================
 * 3D SPATIAL LAYOUT SOLVER (TUNNEL, RING, HELIX)
 * ============================================================================ */

interface CardTransform {
  index: number;
  itemIndex: number;
  position: Vec3;
  right: Vec3;
  up: Vec3;
  normal: Vec3;
  width: number;
  height: number;
  aspect: number;
  model: Mat4;
  invModel: Mat4;
}

interface CameraPose {
  position: Vec3;
  target: Vec3;
  up: Vec3;
  forward: Vec3;
}

function computeLayoutTransforms(
  count: number,
  layout: PassageLayoutMode,
  spacing: number,
  verticalScatter: number,
  cardScale: number,
  aspects: number[]
): { cards: CardTransform[]; floorY: number; ringRadius: number; ringAngleStep: number; avgWidth: number; helixRadius: number; helixAngleStep: number; helixPitch: number } {
  const cards: CardTransform[] = [];
  const worldUp: Vec3 = [0, 1, 0];
  let minBottomY = Infinity;

  const safeCount = Math.max(1, count);
  const ringSlots = layout === 'ring' && safeCount < 8 ? 10 : safeCount;
  const ringAngleStep = (Math.PI * 2) / ringSlots;
  const avgAspect =
    count > 0
      ? aspects.reduce((sum, a) => sum + clamp(a || 1.55, 0.55, 2.4), 0) / count
      : 1.55;
  const avgWidth = avgAspect * cardScale;
  const gap = avgWidth * 0.08;
  const chord = avgWidth + gap;
  const ringRadius =
    ringSlots >= 3
      ? chord / (2 * Math.sin(Math.PI / ringSlots))
      : Math.max(2.6, chord);
  const helixAngleStep = 0.62;
  const helixRadius = Math.max(4.4, cardScale * 1.68 + spacing * 0.25);
  const helixPitch = (spacing * 0.34) / helixAngleStep;

  const totalCards = layout === 'ring' ? ringSlots : count;

  for (let i = 0; i < totalCards; i++) {
    const signedSlot =
      layout === 'ring' && i > Math.floor(totalCards / 2) ? i - totalCards : i;
    const itemIndex = count > 0 ? ((signedSlot % count) + count) % count : 0;
    const rawAspect = clamp(aspects[itemIndex] || 1.55, 0.55, 2.4);
    const height = cardScale;
    const width = cardScale * rawAspect;
    const aspect = width / Math.max(height, 0.001);
    const scatter = layout === 'ring' ? 0 : deterministicScatter(i + 1) * verticalScatter;

    let position: Vec3 = [0, 0, 0];
    let normal: Vec3 = [0, 0, 1];

    if (layout === 'tunnel') {
      const side = i % 2 === 0 ? -1 : 1;
      const laneOffset = width * 0.52 + 0.95;
      position = [side * laneOffset, scatter, -i * spacing];
      normal = vec3Normalize([-side * 0.36, 0, 0.933]);
    } else if (layout === 'ring') {
      const theta = i * ringAngleStep;
      position = [
        Math.sin(theta) * ringRadius,
        0,
        -Math.cos(theta) * ringRadius,
      ];
      normal = vec3Normalize([-Math.sin(theta), 0, Math.cos(theta)]);
    } else {
      // helix: x = cos(t)*R, z = sin(t)*R, y = t*pitch
      const t = i * helixAngleStep;
      position = [
        Math.cos(t) * helixRadius,
        t * helixPitch + scatter * 0.3,
        Math.sin(t) * helixRadius,
      ];
      normal = vec3Normalize([-Math.cos(t), 0, -Math.sin(t)]);
    }

    const right = vec3Normalize(vec3Cross(worldUp, normal));
    const up = vec3Normalize(vec3Cross(normal, right));
    const model = mat4Create();
    mat4FromBasis(model, position, right, up, normal, width, height);
    const invModel = mat4Create();
    mat4Invert(invModel, model);

    const bottomY = position[1] - height * 0.5;
    if (bottomY < minBottomY) minBottomY = bottomY;

    cards.push({
      index: i,
      itemIndex,
      position,
      right,
      up,
      normal,
      width,
      height,
      aspect,
      model,
      invModel,
    });
  }

  const floorY = Number.isFinite(minBottomY) ? minBottomY - 0.03 : -1.0;

  return {
    cards,
    floorY,
    ringRadius,
    ringAngleStep,
    avgWidth,
    helixRadius,
    helixAngleStep,
    helixPitch,
  };
}

function computePathCamera(
  tRaw: number,
  count: number,
  layout: PassageLayoutMode,
  spacing: number,
  cardScale: number,
  floorY: number,
  ringRadius: number,
  ringAngleStep: number,
  avgWidth: number,
  helixRadius: number,
  helixAngleStep: number,
  helixPitch: number,
  reducedMotion: boolean
): CameraPose {
  const t = clamp(tRaw, 0, 1);
  const safeCount = Math.max(1, count);
  let position: Vec3;
  let target: Vec3;

  if (layout === 'tunnel') {
    const totalLength = Math.max(0, safeCount - 1) * spacing;
    const startZ = spacing * 1.45;
    const endZ = -totalLength + spacing * 0.72;
    const camZ = lerp(startZ, endZ, t);
    const swayX = reducedMotion ? 0 : Math.sin(t * Math.PI * 2.0) * 0.22;
    const swayY = reducedMotion ? 0.08 : 0.08 + Math.cos(t * Math.PI * 1.5) * 0.1;
    position = [swayX, swayY, camZ];
    target = [swayX * 0.25, swayY * 0.35, camZ - spacing * 2.1];
  } else if (layout === 'ring') {
    const maxAngle = Math.max(0, safeCount - 1) * ringAngleStep;
    const angle = t * maxAngle;
    const viewDist = Math.min(ringRadius * 1.42, avgWidth * 2.35 + 1.6);
    const innerR = ringRadius - viewDist;
    const camY = 0.18;
    const targetY = -0.05;
    position = [Math.sin(angle) * innerR, camY, -Math.cos(angle) * innerR];
    target = [Math.sin(angle) * ringRadius, targetY, -Math.cos(angle) * ringRadius];
  } else {
    const maxT = Math.max(0, safeCount - 1) * helixAngleStep;
    const curT = t * maxT;
    const viewDist = Math.min(helixRadius * 0.94, cardScale * 2.05 + 1.85);
    const innerR = Math.max(0.05, helixRadius - viewDist);
    const camAngle = curT - (reducedMotion ? 0 : 0.12);
    const camY = curT * helixPitch + 0.08;
    position = [Math.cos(camAngle) * innerR, camY, Math.sin(camAngle) * innerR];
    target = [Math.cos(curT) * helixRadius, curT * helixPitch, Math.sin(curT) * helixRadius];
  }

  const forward = vec3Normalize(vec3Sub(target, position));
  return { position, target, up: [0, 1, 0], forward };
}

function computeFocusCamera(card: CardTransform, fovyRad: number, viewAspect: number): CameraPose {
  const halfTan = Math.tan(fovyRad * 0.5);
  const distV = (card.height * 0.5) / (halfTan * 0.66);
  const distH = (card.width * 0.5) / (halfTan * Math.max(viewAspect, 0.4) * 0.72);
  const dist = Math.max(distV, distH);
  const position = vec3Add(card.position, vec3Scale(card.normal, dist));
  const target: Vec3 = [card.position[0], card.position[1], card.position[2]];
  const forward = vec3Normalize(vec3Sub(target, position));
  return { position, target, up: [0, 1, 0], forward };
}

/* ============================================================================
 * GLSL ES 3.00 SHADERS (WEBGL2)
 * ============================================================================ */

const CARD_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;

uniform mat4 uModel;
uniform mat4 uViewProj;
uniform float uVelocity;
uniform float uBendingStrength;
uniform float uIsReflection;
uniform float uFloorY;
uniform float uFocusMix;
uniform float uHoverMix;

out vec2 vUv;
out vec3 vWorldPos;
out float vOrigWorldY;

void main() {
  vUv = aUv;

  float bend = uVelocity * uBendingStrength * (1.0 - uFocusMix);
  float cx = aPos.x * 2.0;
  float cy = aPos.y * 2.0;

  vec3 localPos = vec3(aPos.x, aPos.y, 0.0);
  // Speed-based cinematic surface bending
  localPos.z += -bend * (cx * cx * 0.16 + cy * cy * 0.10);
  localPos.y += bend * cx * 0.035;
  // Subtle micro-lift on hover
  localPos.z += uHoverMix * 0.045 * (1.0 - uFocusMix);

  vec4 worldPos = uModel * vec4(localPos, 1.0);
  vOrigWorldY = worldPos.y;

  if (uIsReflection > 0.5) {
    worldPos.y = 2.0 * uFloorY - worldPos.y;
  }

  vWorldPos = worldPos.xyz;
  gl_Position = uViewProj * worldPos;
}
`;

const CARD_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
in vec3 vWorldPos;
in float vOrigWorldY;

uniform sampler2D uTex;
uniform float uHasTexture;
uniform float uCardAspect;
uniform float uMediaAspect;
uniform float uCornerRadius;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform vec3 uCameraPos;
uniform vec3 uAccentColor;
uniform vec4 uBorderColor;
uniform float uHoverMix;
uniform float uFocusMix;
uniform float uDimMix;
uniform float uIsReflection;
uniform float uFloorY;
uniform float uFloorReflection;
uniform float uCardScale;

out vec4 fragColor;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  if (uIsReflection > 0.5 && vOrigWorldY < uFloorY) {
    discard;
  }

  // Aspect-normalized SDF for crisp rounded corners
  vec2 p = (vUv - 0.5) * vec2(uCardAspect, 1.0);
  vec2 halfBox = vec2(uCardAspect * 0.5, 0.5);
  float radius = clamp(uCornerRadius, 0.0, min(halfBox.x, halfBox.y));
  float d = sdRoundedBox(p, halfBox, radius);
  float aa = max(fwidth(d), 0.0015);
  float alpha = 1.0 - smoothstep(-aa, aa, d);
  if (alpha <= 0.001) discard;

  // Aspect-preserving cover-fit UVs (zero distortion)
  vec2 mediaUv = vec2(vUv.x, 1.0 - vUv.y);
  float ratio = uMediaAspect / max(uCardAspect, 0.001);
  if (ratio > 1.0) {
    mediaUv.x = (mediaUv.x - 0.5) / ratio + 0.5;
  } else {
    mediaUv.y = (mediaUv.y - 0.5) * ratio + 0.5;
  }

  vec3 texColor;
  if (uHasTexture > 0.5) {
    texColor = texture(uTex, clamp(mediaUv, 0.001, 0.999)).rgb;
  } else {
    // Obsidian placeholder shimmer before image resolves
    float grad = smoothstep(0.0, 1.0, vUv.y);
    texColor = mix(uFogColor + vec3(0.03), uFogColor + vec3(0.075), grad);
  }

  // Subtle diagonal glass specular highlight
  float sheen = smoothstep(0.65, 1.0, 1.0 - abs(vUv.x * 0.8 + vUv.y * 0.5 - 0.72));
  texColor += vec3(0.035) * sheen * (0.45 + 0.55 * uHoverMix);

  // Subtle dimming of background cards while another card is focused
  texColor *= mix(1.0, 0.42, uDimMix);

  // Crisp hairline border + accent glow on hover/focus
  float borderWidth = 0.0085 + uHoverMix * 0.0055 + uFocusMix * 0.007;
  float borderMask = smoothstep(-borderWidth - aa, -borderWidth + aa, d);
  vec3 rimColor = mix(uBorderColor.rgb, uAccentColor, clamp(uHoverMix * 0.7 + uFocusMix, 0.0, 1.0));
  float rimAlpha = mix(uBorderColor.a, 0.92, clamp(uHoverMix * 0.7 + uFocusMix, 0.0, 1.0));
  vec3 color = mix(texColor, rimColor, borderMask * rimAlpha);

  // Reflection attenuation on glossy obsidian floor
  if (uIsReflection > 0.5) {
    float heightAboveFloor = max(0.0, vOrigWorldY - uFloorY);
    float tRefl = clamp(heightAboveFloor / max(uCardScale * 0.85, 0.1), 0.0, 1.0);
    float gradFade = pow(1.0 - smoothstep(0.0, 0.85, tRefl), 1.65);
    float reflFade = gradFade * clamp(uFloorReflection, 0.0, 1.0);
    color = mix(color, uFogColor, 0.25 + 0.55 * tRefl);
    alpha *= reflFade;
    if (alpha <= 0.002) discard;
  }

  // Exponential distance fog
  float camDist = length(uCameraPos - vWorldPos);
  float fogFactor = 1.0 - exp(-pow(camDist * max(uFogDensity, 0.0), 2.0));
  color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

  fragColor = vec4(color, alpha);
}
`;

const FLOOR_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPos;

uniform mat4 uViewProj;
uniform float uFloorY;
uniform vec3 uCameraPos;

out vec3 vWorldPos;

void main() {
  vec3 world = vec3(uCameraPos.x + aPos.x * 160.0, uFloorY, uCameraPos.z + aPos.y * 160.0);
  vWorldPos = world;
  gl_Position = uViewProj * vec4(world, 1.0);
}
`;

const FLOOR_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vWorldPos;

uniform vec3 uFogColor;
uniform vec3 uAccentColor;
uniform float uFogDensity;
uniform vec3 uCameraPos;
uniform float uFloorReflection;

out vec4 fragColor;

void main() {
  float dist = length(uCameraPos - vWorldPos);
  float fog = 1.0 - exp(-pow(dist * max(uFogDensity, 0.001) * 1.15, 2.0));

  // Subtle architectural obsidian sheen with ultra-fine grid lines
  vec2 grid = abs(fract(vWorldPos.xz * 0.25 - 0.5) - 0.5) / max(fwidth(vWorldPos.xz * 0.25), vec2(0.001));
  float line = 1.0 - min(min(grid.x, grid.y), 1.0);
  float sheen = exp(-dist * 0.085) * clamp(uFloorReflection, 0.0, 1.0);

  vec3 base = uFogColor + vec3(0.018, 0.018, 0.024) * sheen;
  base += mix(vec3(0.055), uAccentColor * 0.16, 0.35) * line * sheen * 0.28;

  vec3 color = mix(base, uFogColor, clamp(fog, 0.0, 1.0));
  fragColor = vec4(color, 1.0);
}
`;

const POST_VERTEX_SHADER = `#version 300 es
precision highp float;

out vec2 vUv;

void main() {
  // Fullscreen triangle via gl_VertexID (zero VBO)
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`;

const POST_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uSceneTex;
uniform vec3 uBgColor;
uniform float uVignette;
uniform float uFilmGrain;
uniform float uGrainSeed;

out vec4 fragColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec3 color = texture(uSceneTex, vUv).rgb;

  // Cinematic vignette toward obsidian void
  vec2 centered = vUv - 0.5;
  float distSq = dot(centered, centered);
  float vig = smoothstep(0.18, 0.82, distSq) * clamp(uVignette, 0.0, 1.5);
  color = mix(color, uBgColor * 0.65, clamp(vig, 0.0, 0.92));

  // Deterministic film grain + subtle 8-bit anti-banding dither
  float grainNoise = hash12(gl_FragCoord.xy + vec2(uGrainSeed * 17.31, uGrainSeed * 43.17)) - 0.5;
  color += grainNoise * clamp(uFilmGrain, 0.0, 0.25);

  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

/* ============================================================================
 * WEBGL2 HELPER UTILITIES
 * ============================================================================ */

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vsSource: string, fsSource: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function createSubdividedQuadGeometry(gl: WebGL2RenderingContext, segX: number, segY: number): {
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  ibo: WebGLBuffer;
  indexCount: number;
} | null {
  const verts: number[] = [];
  const indices: number[] = [];

  for (let y = 0; y <= segY; y++) {
    const v = y / segY;
    for (let x = 0; x <= segX; x++) {
      const u = x / segX;
      verts.push(u - 0.5, v - 0.5, u, v);
    }
  }

  for (let y = 0; y < segY; y++) {
    for (let x = 0; x < segX; x++) {
      const i0 = y * (segX + 1) + x;
      const i1 = i0 + 1;
      const i2 = i0 + (segX + 1);
      const i3 = i2 + 1;
      indices.push(i0, i1, i2, i1, i3, i2);
    }
  }

  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  const ibo = gl.createBuffer();
  if (!vao || !vbo || !ibo) return null;

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  gl.bindVertexArray(null);
  return { vao, vbo, ibo, indexCount: indices.length };
}

function createFloorGeometry(gl: WebGL2RenderingContext): {
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
} | null {
  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  if (!vao || !vbo) return null;

  const verts = new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  gl.bindVertexArray(null);
  return { vao, vbo };
}

function createPlaceholderTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([14, 14, 18, 255])
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return tex;
}

/* ============================================================================
 * MEDIA SLOT & GPU RESOURCE STATE
 * ============================================================================ */

interface MediaSlot {
  posterTex: WebGLTexture | null;
  videoTex: WebGLTexture | null;
  image: HTMLImageElement | null;
  video: HTMLVideoElement | null;
  posterLoaded: boolean;
  mediaAspect: number;
  playPending: boolean;
  desiredPlaying: boolean;
  hoverMix: number;
  focusMix: number;
}

interface UniformLocations {
  card: {
    uModel: WebGLUniformLocation | null;
    uViewProj: WebGLUniformLocation | null;
    uVelocity: WebGLUniformLocation | null;
    uBendingStrength: WebGLUniformLocation | null;
    uIsReflection: WebGLUniformLocation | null;
    uFloorY: WebGLUniformLocation | null;
    uFocusMix: WebGLUniformLocation | null;
    uHoverMix: WebGLUniformLocation | null;
    uTex: WebGLUniformLocation | null;
    uHasTexture: WebGLUniformLocation | null;
    uCardAspect: WebGLUniformLocation | null;
    uMediaAspect: WebGLUniformLocation | null;
    uCornerRadius: WebGLUniformLocation | null;
    uFogColor: WebGLUniformLocation | null;
    uFogDensity: WebGLUniformLocation | null;
    uCameraPos: WebGLUniformLocation | null;
    uAccentColor: WebGLUniformLocation | null;
    uBorderColor: WebGLUniformLocation | null;
    uDimMix: WebGLUniformLocation | null;
    uFloorReflection: WebGLUniformLocation | null;
    uCardScale: WebGLUniformLocation | null;
  };
  floor: {
    uViewProj: WebGLUniformLocation | null;
    uFloorY: WebGLUniformLocation | null;
    uCameraPos: WebGLUniformLocation | null;
    uFogColor: WebGLUniformLocation | null;
    uAccentColor: WebGLUniformLocation | null;
    uFogDensity: WebGLUniformLocation | null;
    uFloorReflection: WebGLUniformLocation | null;
  };
  post: {
    uSceneTex: WebGLUniformLocation | null;
    uBgColor: WebGLUniformLocation | null;
    uVignette: WebGLUniformLocation | null;
    uFilmGrain: WebGLUniformLocation | null;
    uGrainSeed: WebGLUniformLocation | null;
  };
}

interface GLContextBundle {
  gl: WebGL2RenderingContext;
  cardProgram: WebGLProgram;
  floorProgram: WebGLProgram;
  postProgram: WebGLProgram;
  quadGeo: { vao: WebGLVertexArrayObject; vbo: WebGLBuffer; ibo: WebGLBuffer; indexCount: number };
  floorGeo: { vao: WebGLVertexArrayObject; vbo: WebGLBuffer };
  postVao: WebGLVertexArrayObject;
  fbo: WebGLFramebuffer;
  fboColorTex: WebGLTexture;
  fboDepthRb: WebGLRenderbuffer;
  fboWidth: number;
  fboHeight: number;
  uniforms: UniformLocations;
}

/* ============================================================================
 * CPU RAYCASTING (EXACT RAY-OBB INTERSECTION IN CARD LOCAL SPACE)
 * ============================================================================ */

function raycastCards(
  ndcX: number,
  ndcY: number,
  invViewProj: Mat4,
  cards: CardTransform[]
): number | null {
  const nearWorld = transformPointMat4(invViewProj, [ndcX, ndcY, -1]);
  const farWorld = transformPointMat4(invViewProj, [ndcX, ndcY, 1]);
  const rayOrigin = nearWorld;
  const rayDir = vec3Normalize(vec3Sub(farWorld, nearWorld));

  let closestT = Infinity;
  let hitIndex: number | null = null;

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const localOrigin = transformPointMat4(card.invModel, rayOrigin);
    const localEnd = transformPointMat4(card.invModel, vec3Add(rayOrigin, rayDir));
    const localDir = vec3Sub(localEnd, localOrigin);

    if (Math.abs(localDir[2]) < 1e-6) continue;
    const t = -localOrigin[2] / localDir[2];
    if (t <= 0 || t >= closestT) continue;

    const hitX = localOrigin[0] + localDir[0] * t;
    const hitY = localOrigin[1] + localDir[1] * t;

    if (Math.abs(hitX) <= 0.5 && Math.abs(hitY) <= 0.5) {
      closestT = t;
      hitIndex = i;
    }
  }

  return hitIndex;
}

/* ============================================================================
 * COMPONENT IMPLEMENTATION
 * ============================================================================ */

const SR_ONLY_STYLE: React.CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

export const PassageGallery3D: React.FC<PassageGallery3DProps> = ({
  items,
  layout = 'tunnel',
  videoPlaybackMode = 'proximity',
  videoActiveDistance = 12,
  maxConcurrentVideos = 3,
  progress,
  scrollDriven = true,
  scrollLengthVh = 320,
  inertia = 0.08,
  spacing = 4.6,
  verticalScatter = 0.6,
  cardScale = 2.6,
  cornerRadius = 0.045,
  bendingStrength = 0.35,
  cursorTilt = 0.08,
  floorReflection = 0.42,
  fogDensity = 0.055,
  vignette = 0.45,
  filmGrain = 0.04,
  backgroundColor,
  reducedMotion,
  onFocusChange,
  onItemAction,
  actionLabel = 'Open',
  hudBottomOffsetPx = 28,
  className,
  style,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [hudProgress, setHudProgress] = useState<number>(progress ?? 0);

  const effectiveReducedMotion = reducedMotion ?? prefersReducedMotion;

  // Mutable engine refs for 60fps loop without React re-render overhead
  const glBundleRef = useRef<GLContextBundle | null>(null);
  const mediaSlotsRef = useRef<MediaSlot[]>([]);
  const cardsRef = useRef<CardTransform[]>([]);
  const invViewProjRef = useRef<Mat4>(mat4Create());
  const isInViewportRef = useRef<boolean>(true);
  const rafIdRef = useRef<number | null>(null);
  const frameCounterRef = useRef<number>(0);

  // Camera & interaction state refs
  const currentProgressRef = useRef<number>(clamp(progress ?? 0, 0, 1));
  const targetProgressRef = useRef<number>(clamp(progress ?? 0, 0, 1));
  const prevProgressRef = useRef<number>(clamp(progress ?? 0, 0, 1));
  const velocityRef = useRef<number>(0);
  const pointerNdcRef = useRef<[number, number]>([0, 0]);
  const smoothTiltRef = useRef<[number, number]>([0, 0]);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const focusedIndexRef = useRef<number | null>(null);
  const lastFocusedIndexRef = useRef<number | null>(null);
  const focusedCardIndexRef = useRef<number | null>(null);
  const lastFocusedCardIndexRef = useRef<number | null>(null);
  const focusBlendRef = useRef<number>(0);
  const hoveredIndexRef = useRef<number | null>(null);

  // Resolved theme colors for WebGL uniforms
  const themeColorsRef = useRef<{
    bg: [number, number, number];
    accent: [number, number, number];
    border: [number, number, number, number];
  }>({
    bg: [7 / 255, 7 / 255, 8 / 255],
    accent: [83 / 255, 34 / 255, 255 / 255],
    border: [1, 1, 1, 0.12],
  });

  // Latest props ref for render loop access
  const propsRef = useRef({
    items,
    layout,
    videoPlaybackMode,
    videoActiveDistance,
    maxConcurrentVideos,
    progress,
    scrollDriven,
    inertia,
    spacing,
    verticalScatter,
    cardScale,
    cornerRadius,
    bendingStrength,
    cursorTilt,
    floorReflection,
    fogDensity,
    vignette,
    filmGrain,
    backgroundColor,
    effectiveReducedMotion,
    onFocusChange,
    onItemAction,
  });

  propsRef.current = {
    items,
    layout,
    videoPlaybackMode,
    videoActiveDistance,
    maxConcurrentVideos,
    progress,
    scrollDriven,
    inertia,
    spacing,
    verticalScatter,
    cardScale,
    cornerRadius,
    bendingStrength,
    cursorTilt,
    floorReflection,
    fogDensity,
    vignette,
    filmGrain,
    backgroundColor,
    effectiveReducedMotion,
    onFocusChange,
    onItemAction,
  };

  /* --------------------------------------------------------------------------
   * Detect OS prefers-reduced-motion
   * -------------------------------------------------------------------------- */
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /* --------------------------------------------------------------------------
   * Sync CSS variables to WebGL color palette
   * -------------------------------------------------------------------------- */
  const syncThemeColors = useCallback(() => {
    const el = outerRef.current;
    const bgRgba = resolveTokenColor(
      el,
      '--cap-bg-void',
      propsRef.current.backgroundColor,
      '#070708',
      [7 / 255, 7 / 255, 8 / 255, 1]
    );
    const accentRgba = resolveTokenColor(
      el,
      '--cap-accent-primary',
      undefined,
      '#5322ff',
      [83 / 255, 34 / 255, 255 / 255, 1]
    );
    const borderRgba = resolveTokenColor(
      el,
      '--cap-border-hairline',
      undefined,
      'rgba(255,255,255,0.12)',
      [1, 1, 1, 0.12]
    );

    themeColorsRef.current = {
      bg: [bgRgba[0], bgRgba[1], bgRgba[2]],
      accent: [accentRgba[0], accentRgba[1], accentRgba[2]],
      border: borderRgba,
    };
  }, []);

  useEffect(() => {
    syncThemeColors();
  }, [backgroundColor, syncThemeColors]);

  /* --------------------------------------------------------------------------
   * Focus & Action Helpers
   * -------------------------------------------------------------------------- */
  const updateFocus = useCallback((nextIndex: number | null, cardIndex?: number | null) => {
    if (nextIndex !== null && (nextIndex < 0 || nextIndex >= propsRef.current.items.length)) {
      nextIndex = null;
    }
    const nextCardIdx =
      nextIndex === null
        ? null
        : cardIndex !== undefined && cardIndex !== null
          ? cardIndex
          : nextIndex;
    if (focusedIndexRef.current === nextIndex && focusedCardIndexRef.current === nextCardIdx) return;
    if (nextIndex !== null) {
      lastFocusedIndexRef.current = nextIndex;
      lastFocusedCardIndexRef.current = nextCardIdx;
    }
    focusedIndexRef.current = nextIndex;
    focusedCardIndexRef.current = nextCardIdx;
    setFocusedIndex(nextIndex);
    const item = nextIndex !== null ? propsRef.current.items[nextIndex] ?? null : null;
    propsRef.current.onFocusChange?.(nextIndex, item);
  }, []);

  const triggerItemAction = useCallback((index: number) => {
    const item = propsRef.current.items[index];
    if (!item) return;
    propsRef.current.onItemAction?.(item, index);
    if (item.href && typeof window !== 'undefined') {
      if (item.external) {
        window.open(item.href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.assign(item.href);
      }
    }
  }, []);

  /* --------------------------------------------------------------------------
   * Smart Video Culling & Playback Reconciliation
   * -------------------------------------------------------------------------- */
  const pauseAllVideos = useCallback(() => {
    const slots = mediaSlotsRef.current;
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      slot.desiredPlaying = false;
      if (slot.video && !slot.video.paused) {
        slot.video.pause();
      }
    }
  }, []);

  const reconcileVideos = useCallback((camPos: Vec3, camForward: Vec3) => {
    const slots = mediaSlotsRef.current;
    const cards = cardsRef.current;
    const {
      videoPlaybackMode: mode,
      videoActiveDistance: maxDist,
      maxConcurrentVideos: maxConcurrent,
    } = propsRef.current;

    if (!isInViewportRef.current || (typeof document !== 'undefined' && document.hidden)) {
      pauseAllVideos();
      return;
    }

    const desired = new Set<number>();
    const focused = focusedIndexRef.current;
    const hovered = hoveredIndexRef.current;

    if (mode === 'focus-only') {
      if (focused !== null && slots[focused]?.video) {
        desired.add(focused);
      }
    } else if (mode === 'hover') {
      if (hovered !== null && slots[hovered]?.video) {
        desired.add(hovered);
      }
      if (focused !== null && slots[focused]?.video) {
        desired.add(focused);
      }
    } else {
      // 'proximity': top N closest cards within active distance and in front of camera (+ focused)
      const bestDistByItem = new Map<number, number>();
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const itemIdx = card.itemIndex;
        const slot = slots[itemIdx];
        if (!slot?.video) continue;

        if (itemIdx === focused) {
          bestDistByItem.set(itemIdx, -1);
          continue;
        }

        const toCard = vec3Sub(card.position, camPos);
        const dist = vec3Length(toCard);
        if (dist > maxDist) continue;

        const dir = dist > 1e-4 ? vec3Scale(toCard, 1 / dist) : camForward;
        const facingDot = vec3Dot(dir, camForward);
        // Pause immediately if card has passed behind camera
        if (facingDot < -0.05) continue;

        const prev = bestDistByItem.get(itemIdx);
        if (prev === undefined || dist < prev) {
          bestDistByItem.set(itemIdx, dist);
        }
      }

      const candidates = Array.from(bestDistByItem.entries())
        .map(([index, dist]) => ({ index, dist }))
        .sort((a, b) => a.dist - b.dist);
      const limit = Math.max(0, maxConcurrent);
      for (let k = 0; k < Math.min(limit, candidates.length); k++) {
        desired.add(candidates[k].index);
      }
    }

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const video = slot.video;
      if (!video) continue;

      const shouldPlay = desired.has(i);
      slot.desiredPlaying = shouldPlay;

      if (shouldPlay) {
        if (video.paused && !slot.playPending) {
          slot.playPending = true;
          const playPromise = video.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise
              .then(() => {
                slot.playPending = false;
                if (!slot.desiredPlaying && !video.paused) {
                  video.pause();
                }
              })
              .catch(() => {
                slot.playPending = false;
              });
          } else {
            slot.playPending = false;
          }
        }
      } else {
        if (!video.paused) {
          video.pause();
        }
      }
    }
  }, [pauseAllVideos]);

  /* --------------------------------------------------------------------------
   * FBO Resize Helper
   * -------------------------------------------------------------------------- */
  const resizeFboIfNeeded = useCallback((bundle: GLContextBundle, width: number, height: number) => {
    const safeW = Math.max(1, width);
    const safeH = Math.max(1, height);
    if (bundle.fboWidth === safeW && bundle.fboHeight === safeH) return;

    const { gl } = bundle;
    bundle.fboWidth = safeW;
    bundle.fboHeight = safeH;

    gl.bindTexture(gl.TEXTURE_2D, bundle.fboColorTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, safeW, safeH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    gl.bindRenderbuffer(gl.RENDERBUFFER, bundle.fboDepthRb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, safeW, safeH);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  }, []);

  /* --------------------------------------------------------------------------
   * Core Single-Frame WebGL2 Renderer (Deterministic & Interactive)
   * -------------------------------------------------------------------------- */
  const renderFrame = useCallback(() => {
    const bundle = glBundleRef.current;
    const canvas = canvasRef.current;
    if (!bundle || !canvas) return;

    const {
      items: curItems,
      layout: curLayout,
      progress: controlledProgress,
      scrollDriven: curScrollDriven,
      inertia: curInertia,
      spacing: curSpacing,
      verticalScatter: curScatter,
      cardScale: curCardScale,
      cornerRadius: curCornerRadius,
      bendingStrength: curBending,
      cursorTilt: curCursorTilt,
      floorReflection: curFloorReflection,
      fogDensity: curFogDensity,
      vignette: curVignette,
      filmGrain: curFilmGrain,
      effectiveReducedMotion: reduced,
    } = propsRef.current;

    const { gl } = bundle;

    // Ensure canvas pixel buffer matches layout dimensions (capped at 2x DPR)
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    resizeFboIfNeeded(bundle, targetW, targetH);

    // 1. Update scroll / deterministic progress
    const isControlled = controlledProgress !== undefined;
    if (isControlled) {
      const clamped = clamp(controlledProgress, 0, 1);
      targetProgressRef.current = clamped;
      currentProgressRef.current = clamped;
      const delta = clamped - prevProgressRef.current;
      velocityRef.current = reduced ? 0 : clamp(delta * 22, -1.6, 1.6);
      prevProgressRef.current = clamped;
    } else {
      if (curScrollDriven && outerRef.current && typeof window !== 'undefined') {
        const outerRect = outerRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, outerRect.height - window.innerHeight);
        targetProgressRef.current = clamp(-outerRect.top / scrollable, 0, 1);
      }

      const factor = reduced ? 1 : clamp(curInertia, 0.01, 1);
      const nextP = lerp(currentProgressRef.current, targetProgressRef.current, factor);
      const delta = nextP - currentProgressRef.current;
      currentProgressRef.current = nextP;
      velocityRef.current = reduced ? 0 : lerp(velocityRef.current, clamp(delta * 38, -1.8, 1.8), 0.25);
      prevProgressRef.current = nextP;
    }

    // Update HUD indicator sparingly
    if (frameCounterRef.current % 4 === 0) {
      setHudProgress((prev) => (Math.abs(prev - currentProgressRef.current) > 0.002 ? currentProgressRef.current : prev));
    }

    const effectiveScatter = curLayout === 'ring' ? 0 : curScatter;
    const effectiveBending = curLayout === 'ring' || reduced ? 0 : curBending;

    // 2. Compute layout transforms using live loaded media aspect ratios
    const slots = mediaSlotsRef.current;
    const aspects = curItems.map((item, i) => item.aspectRatio ?? slots[i]?.mediaAspect ?? 1.55);
    const {
      cards,
      floorY,
      ringRadius,
      ringAngleStep,
      avgWidth,
      helixRadius,
      helixAngleStep,
      helixPitch,
    } = computeLayoutTransforms(curItems.length, curLayout, curSpacing, effectiveScatter, curCardScale, aspects);
    cardsRef.current = cards;

    // 3. Compute camera pose (path + focus blend + cursor tilt)
    const viewAspect = targetW / Math.max(targetH, 1);
    const fovyRad = (50 * Math.PI) / 180;
    const pathCam = computePathCamera(
      currentProgressRef.current,
      curItems.length,
      curLayout,
      curSpacing,
      curCardScale,
      floorY,
      ringRadius,
      ringAngleStep,
      avgWidth,
      helixRadius,
      helixAngleStep,
      helixPitch,
      reduced
    );

    const activeFocusIdx = focusedIndexRef.current;
    const activeFocusCardIdx = focusedCardIndexRef.current;
    const targetFocusBlend = activeFocusIdx !== null ? 1 : 0;
    if (reduced || isControlled) {
      focusBlendRef.current = targetFocusBlend;
    } else {
      focusBlendRef.current = lerp(focusBlendRef.current, targetFocusBlend, 0.11);
      if (Math.abs(focusBlendRef.current - targetFocusBlend) < 0.001) {
        focusBlendRef.current = targetFocusBlend;
      }
    }

    let camPos = pathCam.position;
    let camTarget = pathCam.target;

    const blendCardIdx = activeFocusCardIdx ?? lastFocusedCardIndexRef.current ?? activeFocusIdx ?? lastFocusedIndexRef.current;
    if (focusBlendRef.current > 0.001 && blendCardIdx !== null && cards[blendCardIdx]) {
      const focusCam = computeFocusCamera(cards[blendCardIdx], fovyRad, viewAspect);
      const easeBlend = smoothstep(0, 1, focusBlendRef.current);
      camPos = vec3Lerp(pathCam.position, focusCam.position, easeBlend);
      camTarget = vec3Lerp(pathCam.target, focusCam.target, easeBlend);
    }

    // Cursor tilt (smoothly disabled when reducedMotion or focused)
    const tiltEnabled = !reduced && activeFocusIdx === null;
    const targetTiltX = tiltEnabled ? pointerNdcRef.current[0] * curCursorTilt : 0;
    const targetTiltY = tiltEnabled ? pointerNdcRef.current[1] * curCursorTilt : 0;
    smoothTiltRef.current[0] = lerp(smoothTiltRef.current[0], targetTiltX, reduced ? 1 : 0.09);
    smoothTiltRef.current[1] = lerp(smoothTiltRef.current[1], targetTiltY, reduced ? 1 : 0.09);

    const camForwardRaw = vec3Normalize(vec3Sub(camTarget, camPos));
    const camRight = vec3Normalize(vec3Cross(camForwardRaw, [0, 1, 0]));
    const camUp = vec3Normalize(vec3Cross(camRight, camForwardRaw));
    const tiltStrength = 1.0 - focusBlendRef.current;
    const tiltedTarget = vec3Add(
      camTarget,
      vec3Add(
        vec3Scale(camRight, smoothTiltRef.current[0] * 3.2 * tiltStrength),
        vec3Scale(camUp, smoothTiltRef.current[1] * 2.1 * tiltStrength)
      )
    );
    const camForward = vec3Normalize(vec3Sub(tiltedTarget, camPos));

    // Matrices
    const proj = mat4Create();
    mat4Perspective(proj, fovyRad, viewAspect, 0.1, 180);
    const view = mat4Create();
    mat4LookAt(view, camPos, tiltedTarget, [0, 1, 0]);
    const viewProj = mat4Create();
    mat4Multiply(viewProj, proj, view);
    mat4Invert(invViewProjRef.current, viewProj);

    // 4. Smart video culling & GPU texture update (ONLY for actively playing videos)
    reconcileVideos(camPos, camForward);

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const video = slot.video;
      if (video && slot.videoTex && !video.paused && video.readyState >= 2 && video.videoWidth > 0) {
        if (video.videoHeight > 0 && !curItems[i]?.aspectRatio) {
          slot.mediaAspect = video.videoWidth / video.videoHeight;
        }
        gl.bindTexture(gl.TEXTURE_2D, slot.videoTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      }

      const targetHover = hoveredIndexRef.current === i && activeFocusIdx === null ? 1 : 0;
      const targetFocus = activeFocusIdx === i ? 1 : 0;
      slot.hoverMix = lerp(slot.hoverMix, targetHover, reduced ? 1 : 0.16);
      slot.focusMix = lerp(slot.focusMix, targetFocus, reduced ? 1 : 0.14);
    }
    gl.bindTexture(gl.TEXTURE_2D, null);

    // 5. Scene Pass -> Offscreen FBO
    const theme = themeColorsRef.current;
    gl.bindFramebuffer(gl.FRAMEBUFFER, bundle.fbo);
    gl.viewport(0, 0, targetW, targetH);
    gl.clearColor(theme.bg[0], theme.bg[1], theme.bg[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.CULL_FACE);

    // 5a. Glossy obsidian floor base (depthMask false so mirrored reflections below floorY are not occluded)
    if (curFloorReflection > 0.001) {
      gl.depthMask(false);
      gl.useProgram(bundle.floorProgram);
      gl.bindVertexArray(bundle.floorGeo.vao);
      gl.uniformMatrix4fv(bundle.uniforms.floor.uViewProj, false, viewProj);
      gl.uniform1f(bundle.uniforms.floor.uFloorY, floorY - 0.02);
      gl.uniform3fv(bundle.uniforms.floor.uCameraPos, camPos);
      gl.uniform3fv(bundle.uniforms.floor.uFogColor, theme.bg);
      gl.uniform3fv(bundle.uniforms.floor.uAccentColor, theme.accent);
      gl.uniform1f(bundle.uniforms.floor.uFogDensity, curFogDensity);
      gl.uniform1f(bundle.uniforms.floor.uFloorReflection, curFloorReflection);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.depthMask(true);
    }

    // Back-to-front painter sorting for crisp alpha-blended rounded edges & reflections
    const drawOrder = cards
      .map((card, i) => ({
        index: i,
        distSq: vec3Dot(vec3Sub(card.position, camPos), vec3Sub(card.position, camPos)),
      }))
      .sort((a, b) => b.distSq - a.distSq);

    gl.useProgram(bundle.cardProgram);
    gl.bindVertexArray(bundle.quadGeo.vao);
    gl.uniformMatrix4fv(bundle.uniforms.card.uViewProj, false, viewProj);
    gl.uniform1f(bundle.uniforms.card.uVelocity, velocityRef.current);
    gl.uniform1f(bundle.uniforms.card.uBendingStrength, effectiveBending);
    gl.uniform1f(bundle.uniforms.card.uFloorY, floorY);
    gl.uniform1f(bundle.uniforms.card.uCornerRadius, curCornerRadius);
    gl.uniform3fv(bundle.uniforms.card.uFogColor, theme.bg);
    gl.uniform1f(bundle.uniforms.card.uFogDensity, curFogDensity);
    gl.uniform3fv(bundle.uniforms.card.uCameraPos, camPos);
    gl.uniform3fv(bundle.uniforms.card.uAccentColor, theme.accent);
    gl.uniform4fv(bundle.uniforms.card.uBorderColor, theme.border);
    gl.uniform1f(bundle.uniforms.card.uFloorReflection, curFloorReflection);
    gl.uniform1f(bundle.uniforms.card.uCardScale, curCardScale);
    gl.uniform1i(bundle.uniforms.card.uTex, 0);

    const drawCardList = (isReflectionPass: boolean) => {
      gl.uniform1f(bundle.uniforms.card.uIsReflection, isReflectionPass ? 1.0 : 0.0);
      gl.depthMask(!isReflectionPass);

      for (let k = 0; k < drawOrder.length; k++) {
        const idx = drawOrder[k].index;
        const card = cards[idx];
        const slot = card ? slots[card.itemIndex] : undefined;
        if (!card || !slot) continue;

        const isVideoActive = Boolean(
          slot.video && slot.videoTex && !slot.video.paused && slot.video.readyState >= 2 && slot.video.videoWidth > 0
        );
        const activeTex = isVideoActive ? slot.videoTex : slot.posterTex;
        const hasTexture = isVideoActive || slot.posterLoaded;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, activeTex);

        gl.uniformMatrix4fv(bundle.uniforms.card.uModel, false, card.model);
        gl.uniform1f(bundle.uniforms.card.uHasTexture, hasTexture ? 1.0 : 0.0);
        gl.uniform1f(bundle.uniforms.card.uCardAspect, card.aspect);
        gl.uniform1f(bundle.uniforms.card.uMediaAspect, slot.mediaAspect);
        gl.uniform1f(bundle.uniforms.card.uHoverMix, slot.hoverMix);
        gl.uniform1f(bundle.uniforms.card.uFocusMix, slot.focusMix);
        const dimMix =
          activeFocusCardIdx !== null && activeFocusCardIdx !== idx
            ? focusBlendRef.current
            : 0;
        gl.uniform1f(bundle.uniforms.card.uDimMix, dimMix);

        gl.drawElements(gl.TRIANGLES, bundle.quadGeo.indexCount, gl.UNSIGNED_SHORT, 0);
      }

      gl.depthMask(true);
    };

    // 5b. Mirrored floor reflection pass
    if (curFloorReflection > 0.001) {
      drawCardList(true);
    }

    // 5c. Main 3D gallery cards pass
    drawCardList(false);

    // 6. Post-process Pass -> Default Backbuffer (Vignette + Deterministic Film Grain)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, targetW, targetH);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    gl.useProgram(bundle.postProgram);
    gl.bindVertexArray(bundle.postVao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bundle.fboColorTex);
    gl.uniform1i(bundle.uniforms.post.uSceneTex, 0);
    gl.uniform3fv(bundle.uniforms.post.uBgColor, theme.bg);
    gl.uniform1f(bundle.uniforms.post.uVignette, curVignette);
    gl.uniform1f(bundle.uniforms.post.uFilmGrain, reduced ? 0 : curFilmGrain);

    const deterministicSeed = isControlled
      ? Math.floor(currentProgressRef.current * 10000) % 1024
      : frameCounterRef.current % 1024;
    gl.uniform1f(bundle.uniforms.post.uGrainSeed, deterministicSeed);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    frameCounterRef.current += 1;
  }, [reconcileVideos, resizeFboIfNeeded]);

  /* --------------------------------------------------------------------------
   * Initialize WebGL2 Context, Programs, Geometry & FBO + Cleanup on Unmount
   * -------------------------------------------------------------------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setWebglUnsupported(true);
      return;
    }

    const cardProgram = createProgram(gl, CARD_VERTEX_SHADER, CARD_FRAGMENT_SHADER);
    const floorProgram = createProgram(gl, FLOOR_VERTEX_SHADER, FLOOR_FRAGMENT_SHADER);
    const postProgram = createProgram(gl, POST_VERTEX_SHADER, POST_FRAGMENT_SHADER);
    const quadGeo = createSubdividedQuadGeometry(gl, 24, 16);
    const floorGeo = createFloorGeometry(gl);
    const postVao = gl.createVertexArray();
    const fbo = gl.createFramebuffer();
    const fboColorTex = gl.createTexture();
    const fboDepthRb = gl.createRenderbuffer();

    if (
      !cardProgram ||
      !floorProgram ||
      !postProgram ||
      !quadGeo ||
      !floorGeo ||
      !postVao ||
      !fbo ||
      !fboColorTex ||
      !fboDepthRb
    ) {
      setWebglUnsupported(true);
      return;
    }

    // Configure FBO attachments
    gl.bindTexture(gl.TEXTURE_2D, fboColorTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

    gl.bindRenderbuffer(gl.RENDERBUFFER, fboDepthRb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 1, 1);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboColorTex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fboDepthRb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const uniforms: UniformLocations = {
      card: {
        uModel: gl.getUniformLocation(cardProgram, 'uModel'),
        uViewProj: gl.getUniformLocation(cardProgram, 'uViewProj'),
        uVelocity: gl.getUniformLocation(cardProgram, 'uVelocity'),
        uBendingStrength: gl.getUniformLocation(cardProgram, 'uBendingStrength'),
        uIsReflection: gl.getUniformLocation(cardProgram, 'uIsReflection'),
        uFloorY: gl.getUniformLocation(cardProgram, 'uFloorY'),
        uFocusMix: gl.getUniformLocation(cardProgram, 'uFocusMix'),
        uHoverMix: gl.getUniformLocation(cardProgram, 'uHoverMix'),
        uTex: gl.getUniformLocation(cardProgram, 'uTex'),
        uHasTexture: gl.getUniformLocation(cardProgram, 'uHasTexture'),
        uCardAspect: gl.getUniformLocation(cardProgram, 'uCardAspect'),
        uMediaAspect: gl.getUniformLocation(cardProgram, 'uMediaAspect'),
        uCornerRadius: gl.getUniformLocation(cardProgram, 'uCornerRadius'),
        uFogColor: gl.getUniformLocation(cardProgram, 'uFogColor'),
        uFogDensity: gl.getUniformLocation(cardProgram, 'uFogDensity'),
        uCameraPos: gl.getUniformLocation(cardProgram, 'uCameraPos'),
        uAccentColor: gl.getUniformLocation(cardProgram, 'uAccentColor'),
        uBorderColor: gl.getUniformLocation(cardProgram, 'uBorderColor'),
        uDimMix: gl.getUniformLocation(cardProgram, 'uDimMix'),
        uFloorReflection: gl.getUniformLocation(cardProgram, 'uFloorReflection'),
        uCardScale: gl.getUniformLocation(cardProgram, 'uCardScale'),
      },
      floor: {
        uViewProj: gl.getUniformLocation(floorProgram, 'uViewProj'),
        uFloorY: gl.getUniformLocation(floorProgram, 'uFloorY'),
        uCameraPos: gl.getUniformLocation(floorProgram, 'uCameraPos'),
        uFogColor: gl.getUniformLocation(floorProgram, 'uFogColor'),
        uAccentColor: gl.getUniformLocation(floorProgram, 'uAccentColor'),
        uFogDensity: gl.getUniformLocation(floorProgram, 'uFogDensity'),
        uFloorReflection: gl.getUniformLocation(floorProgram, 'uFloorReflection'),
      },
      post: {
        uSceneTex: gl.getUniformLocation(postProgram, 'uSceneTex'),
        uBgColor: gl.getUniformLocation(postProgram, 'uBgColor'),
        uVignette: gl.getUniformLocation(postProgram, 'uVignette'),
        uFilmGrain: gl.getUniformLocation(postProgram, 'uFilmGrain'),
        uGrainSeed: gl.getUniformLocation(postProgram, 'uGrainSeed'),
      },
    };

    glBundleRef.current = {
      gl,
      cardProgram,
      floorProgram,
      postProgram,
      quadGeo,
      floorGeo,
      postVao,
      fbo,
      fboColorTex,
      fboDepthRb,
      fboWidth: 1,
      fboHeight: 1,
      uniforms,
    };

    syncThemeColors();

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      // Clean up all GPU objects
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(fboColorTex);
      gl.deleteRenderbuffer(fboDepthRb);
      gl.deleteVertexArray(postVao);
      gl.deleteVertexArray(quadGeo.vao);
      gl.deleteBuffer(quadGeo.vbo);
      gl.deleteBuffer(quadGeo.ibo);
      gl.deleteVertexArray(floorGeo.vao);
      gl.deleteBuffer(floorGeo.vbo);
      gl.deleteProgram(cardProgram);
      gl.deleteProgram(floorProgram);
      gl.deleteProgram(postProgram);
      glBundleRef.current = null;
    };
  }, [syncThemeColors]);

  /* --------------------------------------------------------------------------
   * Allocate & Dispose Media Slots (Images + Detached Videos + WebGL Textures)
   * -------------------------------------------------------------------------- */
  useEffect(() => {
    const bundle = glBundleRef.current;
    if (!bundle) return;
    const { gl } = bundle;
    let disposed = false;

    const slots: MediaSlot[] = items.map((item) => {
      const posterTex = createPlaceholderTexture(gl);
      const videoTex = item.videoUrl ? createPlaceholderTexture(gl) : null;

      const slot: MediaSlot = {
        posterTex,
        videoTex,
        image: null,
        video: null,
        posterLoaded: false,
        mediaAspect: item.aspectRatio ?? 1.55,
        playPending: false,
        desiredPlaying: false,
        hoverMix: 0,
        focusMix: 0,
      };

      // Load poster image
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        if (disposed || !slot.posterTex || !glBundleRef.current) return;
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          slot.mediaAspect = img.naturalWidth / img.naturalHeight;
        }
        gl.bindTexture(gl.TEXTURE_2D, slot.posterTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindTexture(gl.TEXTURE_2D, null);
        slot.posterLoaded = true;
      };
      img.src = item.imageUrl;
      slot.image = img;

      // Setup hidden video element with metadata-only preload
      if (item.videoUrl && typeof document !== 'undefined') {
        const video = document.createElement('video');
        video.muted = true;
        video.playsInline = true;
        video.loop = true;
        // qa-ignore: WebGL texImage2D video texture requires CORS-enabled stream
        video.crossOrigin = 'anonymous';
        video.preload = 'metadata';
        video.setAttribute('playsinline', '');
        video.setAttribute('muted', '');
        video.onloadedmetadata = () => {
          if (disposed) return;
          if (video.videoWidth > 0 && video.videoHeight > 0 && !item.aspectRatio) {
            slot.mediaAspect = video.videoWidth / video.videoHeight;
          }
        };
        video.src = item.videoUrl;
        slot.video = video;
      }

      return slot;
    });

    mediaSlotsRef.current = slots;

    return () => {
      disposed = true;
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        if (slot.image) {
          slot.image.onload = null;
          slot.image.onerror = null;
          slot.image.src = '';
          slot.image = null;
        }
        if (slot.video) {
          slot.video.onloadedmetadata = null;
          slot.video.pause();
          slot.video.removeAttribute('src');
          slot.video.load();
          slot.video = null;
        }
        if (slot.posterTex) {
          gl.deleteTexture(slot.posterTex);
          slot.posterTex = null;
        }
        if (slot.videoTex) {
          gl.deleteTexture(slot.videoTex);
          slot.videoTex = null;
        }
      }
      mediaSlotsRef.current = [];
    };
  }, [items]);

  /* --------------------------------------------------------------------------
   * IntersectionObserver + Visibility + RAF Loop Control
   * -------------------------------------------------------------------------- */
  const startLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;
    const tick = () => {
      if (!isInViewportRef.current || (typeof document !== 'undefined' && document.hidden)) {
        rafIdRef.current = null;
        pauseAllVideos();
        return;
      }
      renderFrame();
      rafIdRef.current = requestAnimationFrame(tick);
    };
    rafIdRef.current = requestAnimationFrame(tick);
  }, [pauseAllVideos, renderFrame]);

  const stopLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    pauseAllVideos();
  }, [pauseAllVideos]);

  useEffect(() => {
    const targetEl = outerRef.current;
    if (!targetEl || typeof IntersectionObserver === 'undefined') {
      startLoop();
      return () => stopLoop();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry && entry.isIntersecting);
        isInViewportRef.current = visible;
        if (visible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );

    observer.observe(targetEl);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isInViewportRef.current) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stopLoop();
    };
  }, [startLoop, stopLoop]);

  /* --------------------------------------------------------------------------
   * Deterministic Immediate Render When `progress` Prop Changes (Remotion)
   * -------------------------------------------------------------------------- */
  useEffect(() => {
    if (progress !== undefined) {
      renderFrame();
    }
  }, [progress, layout, spacing, verticalScatter, cardScale, cornerRadius, floorReflection, fogDensity, vignette, filmGrain, renderFrame]);

  /* --------------------------------------------------------------------------
   * Global Escape Key Handler
   * -------------------------------------------------------------------------- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusedIndexRef.current !== null) {
        updateFocus(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [updateFocus]);

  /* --------------------------------------------------------------------------
   * Pointer Interaction (Hover Raycast, Cursor Tilt, Click-to-Zoom & Action)
   * -------------------------------------------------------------------------- */
  const getCanvasNdc = useCallback((clientX: number, clientY: number): [number, number] | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -(((clientY - rect.top) / rect.height) * 2 - 1);
    return [ndcX, ndcY];
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const ndc = getCanvasNdc(e.clientX, e.clientY);
      if (!ndc) return;
      pointerNdcRef.current = ndc;

      const hitCard = raycastCards(ndc[0], ndc[1], invViewProjRef.current, cardsRef.current);
      const hit = hitCard !== null ? (cardsRef.current[hitCard]?.itemIndex ?? null) : null;
      if (hoveredIndexRef.current !== hit) {
        hoveredIndexRef.current = hit;
        setHoveredIndex(hit);
      }
    },
    [getCanvasNdc]
  );

  const handlePointerLeave = useCallback(() => {
    pointerNdcRef.current = [0, 0];
    if (hoveredIndexRef.current !== null) {
      hoveredIndexRef.current = null;
      setHoveredIndex(null);
    }
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const down = pointerDownRef.current;
      pointerDownRef.current = null;
      if (!down) return;

      const moveDist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (moveDist > 8) return;

      const ndc = getCanvasNdc(e.clientX, e.clientY);
      if (!ndc) return;

      const hitCard = raycastCards(ndc[0], ndc[1], invViewProjRef.current, cardsRef.current);
      if (hitCard === null) {
        if (focusedIndexRef.current !== null) {
          updateFocus(null, null);
        }
        return;
      }

      const hitItem = cardsRef.current[hitCard]?.itemIndex ?? hitCard;
      if (focusedIndexRef.current === hitItem && focusedCardIndexRef.current === hitCard) {
        // Click 2 on currently focused card -> trigger action / navigate href
        triggerItemAction(hitItem);
      } else {
        // Click 1 -> smoothly focus exact virtual card
        updateFocus(hitItem, hitCard);
      }
    },
    [getCanvasNdc, triggerItemAction, updateFocus]
  );

  const focusedItem = useMemo(
    () => (focusedIndex !== null ? items[focusedIndex] ?? null : null),
    [focusedIndex, items]
  );

  const isStickyScrollMode = progress === undefined && scrollDriven;
  const resolvedBg = backgroundColor ?? 'var(--cap-bg-void, #070708)';

  /* --------------------------------------------------------------------------
   * Render
   * -------------------------------------------------------------------------- */
  return (
    <section
      ref={outerRef}
      className={className}
      aria-label="3D Passage Gallery"
      style={{
        position: 'relative',
        width: '100%',
        height: isStickyScrollMode ? `${Math.max(100, scrollLengthVh)}vh` : '100%',
        minHeight: isStickyScrollMode ? undefined : '100vh',
        backgroundColor: resolvedBg,
        color: 'var(--cap-text-primary, #f4f4f6)',
        ...style,
      }}
    >
      {/* Semantic & SEO Accessible Navigation Tree (Screen Readers + Keyboard Tab/Enter/Escape) */}
      <nav aria-label="Gallery Items" style={SR_ONLY_STYLE}>
        <ul>
          {items.map((item, idx) => (
            <li key={item.id}>
              <img src={item.imageUrl} alt={item.title} loading="lazy" />
              {item.href ? (
                <a
                  href={item.href}
                  target={item.external ? '_blank' : '_self'}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  onFocus={() => updateFocus(idx)}
                  onClick={(e) => {
                    if (focusedIndexRef.current !== idx) {
                      e.preventDefault();
                      updateFocus(idx);
                    } else if (onItemAction) {
                      onItemAction(item, idx);
                    }
                  }}
                >
                  {item.title}
                  {item.subtitle ? ` — ${item.subtitle}` : ''}
                </a>
              ) : (
                <button
                  type="button"
                  onFocus={() => updateFocus(idx)}
                  onClick={() => {
                    if (focusedIndexRef.current !== idx) {
                      updateFocus(idx);
                    } else {
                      triggerItemAction(idx);
                    }
                  }}
                >
                  {item.title}
                  {item.subtitle ? ` — ${item.subtitle}` : ''}
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* Sticky 100vh Viewport Stage */}
      <div
        ref={stickyRef}
        style={{
          position: isStickyScrollMode ? 'sticky' : 'relative',
          top: 0,
          width: '100%',
          height: isStickyScrollMode ? '100vh' : '100%',
          minHeight: isStickyScrollMode ? undefined : '100%',
          overflow: 'hidden',
          backgroundColor: resolvedBg,
        }}
      >
        {webglUnsupported ? (
          <div
            role="list"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '20px',
              padding: '32px',
              height: '100%',
              overflowY: 'auto',
              boxSizing: 'border-box',
            }}
          >
            {items.map((item, idx) => (
              <div
                key={item.id}
                role="listitem"
                onClick={() => triggerItemAction(idx)}
                style={{
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid var(--cap-border-hairline, rgba(255,255,255,0.12))',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  cursor: 'pointer',
                }}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  style={{ width: '100%', aspectRatio: String(item.aspectRatio ?? 1.55), objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '14px 16px' }}>
                  {item.tag && (
                    <div
                      style={{
                        fontSize: '11px',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: 'var(--cap-accent-primary, #5322ff)',
                        marginBottom: '4px',
                      }}
                    >
                      {item.tag}
                    </div>
                  )}
                  <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--cap-text-primary, #f4f4f6)' }}>
                    {item.title}
                  </div>
                  {item.subtitle && (
                    <div style={{ fontSize: '13px', color: 'var(--cap-text-secondary, rgba(244,244,246,0.68))', marginTop: '4px' }}>
                      {item.subtitle}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              cursor: hoveredIndex !== null ? 'pointer' : focusedIndex !== null ? 'zoom-out' : 'default',
              touchAction: 'pan-y',
            }}
          />
        )}

        {/* Minimalist Obsidian Progress Rail */}
        {!webglUnsupported && items.length > 1 && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              right: '24px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '2px',
              height: '120px',
              backgroundColor: 'var(--cap-border-hairline, rgba(255,255,255,0.12))',
              borderRadius: '999px',
              overflow: 'hidden',
              pointerEvents: 'none',
              opacity: focusedIndex !== null ? 0.18 : 0.75,
              transition: effectiveReducedMotion ? 'none' : 'opacity 260ms ease',
            }}
          >
            <div
              style={{
                width: '100%',
                height: `${clamp(hudProgress, 0, 1) * 100}%`,
                backgroundColor: 'var(--cap-accent-primary, #5322ff)',
                borderRadius: '999px',
              }}
            />
          </div>
        )}

        {/* Focused Card Cinematic Caption HUD */}
        {!webglUnsupported && focusedItem && focusedIndex !== null && (
          <div
            role="dialog"
            aria-label={focusedItem.title}
            style={{
              position: 'absolute',
              left: '50%',
              bottom: `${hudBottomOffsetPx}px`,
              transform: 'translateX(-50%)',
              maxWidth: 'min(560px, calc(100% - 32px))',
              width: 'max-content',
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              padding: '14px 18px',
              borderRadius: '14px',
              backgroundColor: 'rgba(7, 7, 8, 0.78)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid var(--cap-border-hairline, rgba(255,255,255,0.12))',
              boxShadow: '0 20px 48px rgba(0, 0, 0, 0.55)',
              color: 'var(--cap-text-primary, #f4f4f6)',
              zIndex: 5,
            }}
          >
            <div style={{ minWidth: 0 }}>
              {focusedItem.tag && (
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: 'var(--cap-accent-primary, #5322ff)',
                    marginBottom: '4px',
                  }}
                >
                  {focusedItem.tag}
                </div>
              )}
              <div
                style={{
                  fontSize: '15px',
                  fontWeight: 600,
                  lineHeight: 1.25,
                  color: 'var(--cap-text-primary, #f4f4f6)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {focusedItem.title}
              </div>
              {focusedItem.subtitle && (
                <div
                  style={{
                    fontSize: '12px',
                    lineHeight: 1.35,
                    color: 'var(--cap-text-secondary, rgba(244,244,246,0.68))',
                    marginTop: '3px',
                  }}
                >
                  {focusedItem.subtitle}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              {(focusedItem.href || onItemAction) && (
                <button
                  type="button"
                  onClick={() => triggerItemAction(focusedIndex)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: 'var(--cap-accent-primary, #5322ff)',
                    color: 'var(--cap-text-primary, #f4f4f6)',
                    fontSize: '12px',
                    fontWeight: 600,
                    letterSpacing: '0.03em',
                    cursor: 'pointer',
                  }}
                >
                  {actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => updateFocus(null)}
                aria-label="Close focused preview"
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid var(--cap-border-hairline, rgba(255,255,255,0.12))',
                  backgroundColor: 'transparent',
                  color: 'var(--cap-text-secondary, rgba(244,244,246,0.68))',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                ESC
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PassageGallery3D;