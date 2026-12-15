import z from "zod";
import { MusicSchema } from "./music";

export const PlaylistTrackSchema = z.object({
    music_id: z.string().min(1),
    position: z.number().int().nonnegative(),
    added_at: z.string().nullable().optional(),
    music:    MusicSchema,
});

export type PlaylistTrackDTO = z.infer<typeof PlaylistTrackSchema>;

export const PlaylistSchema = z.object({
    _id:          z.string().min(1),
    name:         z.string().min(1),
    description:  z.string().nullable().optional(),
    tracks_count: z.number().int().nonnegative().default(0),
    tracks:       z.array(PlaylistTrackSchema).optional(),
    is_system:    z.boolean().optional(),
    createdAt:    z.string(),
    updatedAt:    z.string(),
});

export type PlaylistDTO = z.infer<typeof PlaylistSchema>;

export const PlaylistListSchema = z.object({
    status: z.string(),
    data:   z.array(PlaylistSchema),
});

export const PlaylistItemSchema = z.object({
    status: z.string(),
    data:   PlaylistSchema,
});