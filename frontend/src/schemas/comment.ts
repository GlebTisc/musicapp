import z from "zod";

export const CommentSchema = z.object({
    _id: z.string().min(1),
    user_id: z.string().min(1),
    username: z.string(),
    music_id: z.string().min(1),
    text: z.string(),
    createdAt: z.string(),
    updatedAt: z.string().nullable().optional(),
});

export type CommentDTO = z.infer<typeof CommentSchema>;