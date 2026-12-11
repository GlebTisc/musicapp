'use server';

import z from 'zod';
import { redirect } from 'next/navigation';
import { adminSections, type SectionKey } from './_lib/sections';
import { ProxyFailure, proxyFetch } from '@/lib/proxyFetch';
import { detailsToFieldErrors, hasApiErrorDetails } from '@/lib/apiError';
import { CreateCategorySchema, CreateUserSchema, UpdateCategorySchema, UpdateMusicSchema, UpdateUserSchema, type CreateUserDTO, } from '@/schemas/crud';

export type FormState = {
    fieldErrors?: Record<string, string[]>;
    formError?: string;
} | null;

/**
 * Delete function
 * 
 * @param section 
 * @param id 
 * @returns 
 */
export async function deleteItem(
    section: SectionKey,
    id: string,
): Promise<{ success: true } | { error: string }> {
    const result = await proxyFetch({
        method: 'DELETE',
        path: `${adminSections[section].endpoint}/${id}`,
        revalidate: `/admin/${section}`,
    });
    return result.ok ? { success: true } : { error: result.message };
}

/**
 * Helper function for error formatting
 * 
 * @param result 
 * @returns 
 */
function returnErrors(result: ProxyFailure) {
    let fieldErrors;

    // ApiErrorDetails typeguard
    if (hasApiErrorDetails(result)) {
        fieldErrors = detailsToFieldErrors(result);
    }

    return fieldErrors ? { fieldErrors } : { formError: result.message };
}

/**
 * 'Create user' request
 * 
 * @param _prev 
 * @param formData 
 * @returns 
 */
export async function createUser(
    _prev: FormState,
    formData: FormData,
): Promise<FormState> {
    const parsed = CreateUserSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) {
        return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
    }

    const result = await proxyFetch({
        method: 'POST',
        path: '/api/user/create',
        body: parsed.data,
        revalidate: '/admin/users',
    });

    if (!result.ok) {
        return returnErrors(result);
    }

    redirect('/admin/users?created=1');
}

/**
 * 'Update user' request
 * 
 * @param id 
 * @param _prev 
 * @param formData 
 * @returns 
 */
export async function updateUser(
    id: string,
    _prev: FormState,
    formData: FormData,
): Promise<FormState> {
    const parsed = UpdateUserSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) {
        return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
    }

    const result = await proxyFetch({
        method: 'PATCH',
        path: `/api/user/update/${id}`,
        body: parsed.data,
        revalidate: [`/admin/users/${id}`, '/admin/users'],
    });

    if (!result.ok) {
        return returnErrors(result);
    }

    return { fieldErrors: {} };
}

/**
 * 'Create category' request
 * 
 * @param _prev
 * @param formData 
 * @returns 
 */
export async function createCategory(_prev: FormState, formData: FormData): Promise<FormState> {
    const parsed = CreateCategorySchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

    const result = await proxyFetch({
        method: 'POST',
        path: '/api/category',
        body: parsed.data,
        revalidate: ['/admin/categories'],
    });

    if (!result.ok) {
        return returnErrors(result);
    }

    redirect('/admin/categories?created=1');
}

/**
 * 'Update category' request
 * 
 * @param id
 * @param _prev 
 * @param formData 
 * @returns 
 */
export async function updateCategory(
    id: string, _prev: FormState, formData: FormData,
): Promise<FormState> {
    const parsed = UpdateCategorySchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

    const result = await proxyFetch({
        method: 'PATCH',
        path: `/api/category/${id}`,
        body: parsed.data,
        revalidate: [`/admin/categories/${id}`, '/admin/categories'],
    });

    if (!result.ok) {
        return returnErrors(result);
    }

    return { fieldErrors: {} };
}

/**
 * 'Update music' request; (create is handled via Axios)
 * 
 * @param id
 * @param _prev 
 * @param formData 
 * @returns 
 */
export async function updateMusic(
    id: string, _prev: FormState, formData: FormData,
): Promise<FormState> {
    const parsed = UpdateMusicSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

    const result = await proxyFetch({
        method: 'PATCH',
        path: `/api/music/${id}`,
        body: parsed.data,
        revalidate: [`/admin/music/${id}`, '/admin/music'],
    });

    if (!result.ok) {
        return returnErrors(result);
    }

    return { fieldErrors: {} };
}