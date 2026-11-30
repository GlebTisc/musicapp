import { Box, Typography } from '@mui/material';
import MusicForm from '@/components/admin/MusicForm';
import { fetchAllCategories } from '@/lib/admin/fetchCategories';

export default async function CreateMusicPage() {
    const categories = await fetchAllCategories();
    return (
        <Box sx={{ width: '100%', maxWidth: 560, mx: 'auto' }}>
            <Typography variant="h5" color="text.primary" sx={{ mb: 2 }}>
                Create track
            </Typography>
            <MusicForm mode="create" categories={categories} />
        </Box>
    );
}