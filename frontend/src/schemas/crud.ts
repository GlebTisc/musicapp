import { z } from 'zod';
import { PasswordField, RoleField, UserCoreSchema } from './user';
import { CategorySchema, NameField, SlugField } from './category';
import { MusicMetaDTO, MusicMetaSchema, MusicSchema } from './music';
import { CommentSchema } from './comment';

/**
 * Wrapper for admin response
 * 
 * @param item 
 * @returns 
 */
const listResponse = <T extends z.ZodType>(item: T) =>
    z.object({
        status: z.string(),
        data: z.object({
            items: z.array(item).optional(),
            total: z.number().int().nonnegative().optional(),
        }),
    });

const singleApiItemResponse = <T extends z.ZodType>(item: T) =>
    z.object({
        status: z.string(),
        data: item
    });

export const UserSchema = UserCoreSchema.extend({
    _id: z.string().min(1),
    role: RoleField
});

export type User = z.infer<typeof UserSchema>;

export const UserItemApiResponse = singleApiItemResponse(UserSchema);

export const UserListSchema = listResponse(UserSchema);

export const CreateUserSchema = UserCoreSchema.extend({
    role: RoleField,
    password: PasswordField,
});
export type CreateUserDTO = z.infer<typeof CreateUserSchema>;

export const UpdateUserSchema = UserCoreSchema.extend({
    role: RoleField,
});
export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>;

export const CategoryListSchema = listResponse(CategorySchema);

export const CategoryItemApiResponse = singleApiItemResponse(CategorySchema);

export const CreateCategorySchema = z.object({
    name: NameField,
    slug: SlugField
});
export type CreateCategoryDTO = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = CreateCategorySchema;
export type UpdateCategoryDTO = z.infer<typeof UpdateCategorySchema>;

export const MusicListSchema = listResponse(MusicSchema);

export const MusicItemApiResponse = singleApiItemResponse(MusicSchema);

export const CreateMusicSchema = MusicMetaSchema;
export type CreateMusicDTO = MusicMetaDTO;

export const UpdateMusicSchema = MusicMetaSchema;
export type UpdateMusicDTO = MusicMetaDTO;

export const CommentListSchema = listResponse(CommentSchema);