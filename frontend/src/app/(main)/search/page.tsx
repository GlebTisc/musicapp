import { Box, Typography } from '@mui/material';
import { proxyFetch } from '@/lib/proxyFetch';
import MusicGrid from '@/components/main/MusicGrid';
import { MusicListSchema } from '@/schemas/crud';
import { PaginationWrapper } from '@/components/Pagination';

const PER_PAGE = 10;

export default async function SearchPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string; page?: string }>;
}) {
    const { q = '', page: pageParam = '1' } = await searchParams;
    const query = q.trim();
    const page = Math.max(1, Number(pageParam) || 1);

    if (!query) {
        return (
            <Box sx={{ p: 6, textAlign: 'center', width: '100%' }}>
                <Typography variant="h6" color="text.secondary">
                    Type something to search
                </Typography>
            </Box>
        );
    }

    const result = await proxyFetch({
        method: 'GET',
        path: '/api/music',
        searchParams: { search: query, page },
        schema: MusicListSchema,
    });

    if (!result.ok) throw new Error(result.message);

    const { items, total = 0 } = result.data.data;
    const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, width: '100%', maxWidth: 1400, mx: 'auto' }}>
            <Typography variant="h5" color="text.primary" sx={{ mb: 3 }}>
                Search results for &ldquo;{query}&rdquo;{' '}
                {total > 0 && <Typography component="span" color="text.secondary">({total})</Typography>}
            </Typography>

            {(!items || items.length === 0) ? (
                <Box sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">
                        Nothing found for &ldquo;{query}&rdquo;
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Try a different query
                    </Typography>
                </Box>
            ) : (
                <>
                    <MusicGrid musicList={items} />

                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                        <PaginationWrapper page={page} count={pageCount} color="secondary" />
                    </Box>
                </>
            )}
        </Box>
    );
}