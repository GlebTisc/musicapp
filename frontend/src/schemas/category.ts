import z from "zod";

export const CategorySchema = z.object({
    _id: z.string().min(1),
    name: z.string().min(1),
    slug: z.string().min(1),
});

export type CategoryDTO = z.infer<typeof CategorySchema>;

export const NameField = z.string()
    .min(1, 'Name is required')
    .max(100)
    .regex(/^[a-zA-Z0-9-]+$/, 'Only letters, digits and hyphens');

export const SlugField = z.string()
    .min(1, 'Slug is required')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Only lowercase letters, digits and hyphens');