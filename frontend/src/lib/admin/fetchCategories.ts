import { proxyFetch } from '@/lib/proxyFetch';
import { CategoryListSchema } from '@/schemas/admin';
import { CategoryDTO } from '@/schemas/category';

/**
 * Loads categories in the select on music page (admin panel)
 */
export async function fetchAllCategories(): Promise<CategoryDTO[]> {
    const result = await proxyFetch({
        method: 'GET',
        path: '/api/category/all',
        searchParams: { page: 1 },
        schema: CategoryListSchema,
    });

    if (!result.ok) {
        console.warn('[fetchAllCategories] failed:', result.message);
        return [];
    }

    if (!result.data.data.items) {
        console.warn('[fetchAllCategories] failed: data is undefined');
        return [];
    }

    return result.data.data.items;
}