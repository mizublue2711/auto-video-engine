import { z } from 'zod';

const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  vi: z.string().min(1),
});

const ShotSchema = z.object({
  shot_id: z.string().min(1),
  label: z.string().min(1),
  start_sec: z.number().nonnegative(),
  duration_sec: z.number().positive(),
  effective_fps: z.number().int().positive(),
  notes: z.string(),
});

const BehindTheSeamsGroupSchema = z.object({
  folder: z.string().min(1),
  title: LocalizedTextSchema,
  items: z.array(
    z.object({
      src: z.string().min(1),
      label: z.string().min(1),
      width: z.number().int().positive().optional(),
      height: z.number().int().positive().optional(),
      fps: z.number().positive().optional(),
      duration: z.number().positive().optional(),
    })
  ),
});

export const AniaraFilmSchema = z.object({
  project_id: z.literal('aniara'),
  title: LocalizedTextSchema,
  subtitle: LocalizedTextSchema,
  specs: z.object({
    aspect_ratio: z.literal('16:9'),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    fps: z.number().int().positive(),
    duration_sec: z.number().positive(),
    audio_codec: z.string().min(1),
    color_grade: z.string().min(1),
  }),
  master_video: z.string().min(1),
  production_spec_pdf: z.string().min(1),
  assets: z.array(z.string().min(1)),
  shots: z.array(ShotSchema).min(1),
  behind_the_seams: z.array(BehindTheSeamsGroupSchema).min(1),
});

export type AniaraFilmConfig = z.infer<typeof AniaraFilmSchema>;
