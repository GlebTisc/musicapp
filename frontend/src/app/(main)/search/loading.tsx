import { Box, Skeleton } from '@mui/material';
import FieldSkeleton from '@/components/skeletons/FieldSkeleton';
import MusicCardSkeleton from '@/components/skeletons/MusicCardSkeleton';

export default function SearchLoading() {
    return (
        <Box sx={{ p: { xs: 2, md: 3 }, width: '100%', maxWidth: 1400, mx: 'auto' }}>
            <FieldSkeleton variant="text" width={300} height={40} sx={{ mb: 3 }} />
            <Box
                sx={{
                    display: 'grid',
                    flexWrap: 'wrap',
                    gap: 2,
                }}
            >
                {Array.from({ length: 20 }).map((_, i) => (
                    <MusicCardSkeleton key={i} />
                ))}
            </Box>
        </Box>
    );
}