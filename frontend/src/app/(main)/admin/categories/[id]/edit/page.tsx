import { notFound } from 'next/navigation';
import { Box, Typography } from '@mui/material';
import { CategoryItemApiResponse } from '@/schemas/admin';
import { proxyFetch } from '@/lib/proxyFetch';
import { updateCategory } from '../../../actions';
import CategoryForm from '@/components/admin/CategoryForm';

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const result = await proxyFetch({
        method: 'GET',
        path: `/api/category/${id}`,
        schema: CategoryItemApiResponse,
    });

    if (!result.ok) {
        if (result.status === 404) notFound();
        throw new Error(result.message);
    }

    const category = result.data.data;
    const action = updateCategory.bind(null, id);

    return (
        <Box sx={{ width: '100%', maxWidth: 560, mx: 'auto' }}>
            <Typography variant="h5" color="text.primary" sx={{ mb: 2 }}>
                Edit: {category.name}
            </Typography>
            <CategoryForm
                action={action}
                mode="edit"
                initial={{ name: category.name, slug: category.slug }}
            />
        </Box>
    );
}