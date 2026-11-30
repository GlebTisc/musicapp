import { Box, Typography } from '@mui/material';
import { createCategory } from '../../actions';
import CategoryForm from '@/components/admin/CategoryForm';

export default function CreateCategoryPage() {
    return (
        <Box sx={{ width: '100%', maxWidth: 560, mx: 'auto' }}>
            <Typography variant="h5" color="text.primary" sx={{ mb: 2 }}>
                Create category
            </Typography>
            <CategoryForm action={createCategory} mode="create" />
        </Box>
    );
}