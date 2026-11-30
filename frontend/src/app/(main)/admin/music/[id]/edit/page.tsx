import { notFound } from 'next/navigation';
import { Box, Typography } from '@mui/material';
import { MusicItemApiResponse } from '@/schemas/admin';
import { proxyFetch } from '@/lib/proxyFetch';
import MusicForm from '@/components/admin/MusicForm';
import { fetchAllCategories } from '@/lib/admin/fetchCategories';

export default async function EditMusicPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const [musicResult, categories] = await Promise.all([
        proxyFetch({ method: 'GET', path: `/api/music/${id}`, schema: MusicItemApiResponse }),
        fetchAllCategories(),
    ]);

    if (!musicResult.ok) {
        if (musicResult.status === 404) notFound();
        throw new Error(musicResult.message);
    }

    const music = musicResult.data.data;

    return (
        <Box sx={{ width: '100%', maxWidth: 560, mx: 'auto' }}>
            <Typography variant="h5" color="text.primary" sx={{ mb: 2 }}>
                Edit: {music.title}
            </Typography>
            <MusicForm
                mode="edit"
                musicId={id}
                categories={categories}
                initial={{
                    title: music.title,
                    artist: music.artist,
                    category_id: music.category_id,
                    year: music.year ?? null,
                    url: music.url ?? null,
                    cover_url: music.cover_url ?? null,
                }}
            />
        </Box>
    );
}