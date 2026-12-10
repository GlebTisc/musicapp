import { Box, Typography } from '@mui/material';
import { proxyFetch } from '@/lib/proxyFetch';
import { MusicListSchema, CategoryListSchema } from '@/schemas/admin';
import Section from '@/components/main/Section';

const LIMIT = 20;
const CATEGORIES = 5;

export default async function HomePage() {
    // get popular, the most liked music and random categories
    const [popularRes, likedRes, categoriesRes] = await Promise.all([
        proxyFetch({
            method: 'GET',
            path: '/api/music/popular',
            searchParams: { limit: LIMIT },
            schema: MusicListSchema,
        }),
        proxyFetch({
            method: 'GET',
            path: '/api/music/liked-most',
            searchParams: { limit: LIMIT },
            schema: MusicListSchema,
        }),
        proxyFetch({
            method: 'GET',
            path: '/api/category/random',
            searchParams: { limit: CATEGORIES },
            schema: CategoryListSchema,
        }),
    ]);

    const popular = popularRes.ok ? (popularRes.data.data.items ?? []) : [];
    const likedMost = likedRes.ok ? (likedRes.data.data.items ?? []) : [];
    const categories = categoriesRes.ok ? (categoriesRes.data.data.items ?? []) : [];

    // get songs for each category
    const categorySections = await Promise.all(
        categories.map(async (c) => {
            const res = await proxyFetch({
                method: 'GET',
                path: `/api/music/by-category/${c._id}`,
                searchParams: { limit: LIMIT },
                schema: MusicListSchema,
            });
            return {
                category: c,
                musicList: res.ok ? (res.data.data.items ?? []) : [],
            };
        }),
    );

    // if no music have been created yet - show mock
    const hasAnyData = popular.length > 0
        || likedMost.length > 0
        || categorySections.some((s) => s.musicList.length > 0);

    if (!hasAnyData) {
        return (
            <Box sx={{ p: 6, textAlign: 'center', width: '100%' }}>
                <Typography variant="h6" color="text.secondary">
                    No music yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Add some tracks in the admin panel to get started.
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, width: '100%', maxWidth: 1400 }}>
            <Section title="Popular" musicList={popular} />
            <Section title="Most liked" musicList={likedMost} />
            {categorySections.map(({ category, musicList }) => (
                <Section key={category._id} title={category.name} musicList={musicList} />
            ))}
        </Box>
    );
}