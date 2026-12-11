import z from "zod";

export const MusicSchema = z.object({
    _id: z.string().min(1),
    title: z.string().min(1),
    artist: z.string().min(1),
    category_id: z.string().min(1),
    duration: z.number().nullable().optional(),
    url: z.string().nullable().optional(),
    cover_url: z.string().nullable().optional(),
    year: z.number().nullable().optional(),
    views_count: z.number().int().nonnegative().default(0),
    likes_count: z.number().int().nonnegative().default(0),
    liked_by_me: z.boolean().optional(),
    guest_views_remaining: z.number().int().nonnegative().nullable().optional(),
});

export type MusicDTO = z.infer<typeof MusicSchema>;

export const MusicMetaSchema = z.object({
    title: z.string().min(1, 'Title is required').max(200),
    artist: z.string().min(1, 'Artist is required').max(200),
    category_id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category'),
    year: z.preprocess(
        (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
        z.number().int().min(1900).max(2100).nullable(),
    ).optional(),
});

export type MusicMetaDTO = z.infer<typeof MusicMetaSchema>;