import { z } from "zod";

export const SearchPayloadSchema = z.object({
  q: z.string().trim().min(1).max(180),
  lang: z.enum(["ar", "fr"]).default("ar"),
  sector: z.enum(["1", "2", "3", "4", "5", "6", "7", "all"]).optional(),
  status: z.enum(["normal", "green", "red", "all"]).optional(),
  page: z.number().int().min(1).optional(),
  pageSize: z.number().int().min(1).max(100).optional(),
});

export const BrowsePayloadSchema = z.object({
  lang: z.enum(["ar", "fr"]).default("ar"),
  sector: z.enum(["1", "2", "3", "4", "5", "6", "7", "all"]).default("all"),
  status: z.enum(["normal", "green", "red", "all"]).default("all"),
  subgroup: z.string().optional(),
  complementaryTo: z.string().regex(/^\d{6}$/).optional(),
  q: z.string().trim().max(180).optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(24),
});

/**
 * Maximum activities in one project analysis. A project is a handful of
 * codes, not the whole catalogue: 50 codes ≈ 500 bytes of JSON, well
 * under the 16 KB `readJsonBody` limit. The previous cap
 * (`record_count` = 2,136 ≈ 19 KB) could never pass the body limit, so
 * large requests failed with a confusing 413 despite passing validation.
 */
export const MAX_ANALYZE_CODES = 50;

export const AnalyzePayloadSchema = z.object({
  codes: z.array(z.string().regex(/^\d{6}$/)).min(1).max(MAX_ANALYZE_CODES),
  description: z.string().trim().max(180).default(""),
  primaryCode: z.string().regex(/^\d{6}$/).nullable().optional(),
  lang: z.enum(["ar", "fr"]).default("ar"),
});

