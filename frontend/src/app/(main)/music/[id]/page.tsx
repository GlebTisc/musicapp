import { notFound } from 'next/navigation';
import { Box, Typography } from '@mui/material';
import { proxyFetch } from '@/lib/proxyFetch';
import { AudioPlayer } from '@/components/music/AudioPlayer';
import { LikeButton } from '@/components/music/LikeButton';
import { CommentsSection } from '@/components/music/CommentsSection';
import Image from 'next/image';
import { MusicItemApiResponse } from '@/schemas/crud';
import { AddToPlaylistButton } from '@/components/playlist/AddToPlaylistButton';

export default async function MusicPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const result = await proxyFetch({
        method: 'GET',
        path: `/api/music/${id}`,
        schema: MusicItemApiResponse,
    });

    if (!result.ok) {
        if (result.status === 404) notFound();
        throw new Error(result.message);
    }

    const music = result.data.data;
    const isAuthenticated = music.guest_views_remaining === null;
    const canPlay = music.guest_views_remaining === null
        || (music.guest_views_remaining ?? 0) > 0;

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto', width: '100%' }}>
            {/* Header */}
            <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
                <Box sx={{ position: 'relative', width: 240, height: 240, flexShrink: 0, borderRadius: 2, overflow: 'hidden' }}>
                    <Image
                        src={music.cover_url ?? '/images/default-cover.jpg'}
                        alt={music.title}
                        fill
                        unoptimized
                        style={{ objectFit: 'cover' }}
                    />
                </Box>
                <Box sx={{ flex: 1, minWidth: 280 }}>
                    <Typography variant="h4" color="text.primary" sx={{ mb: 1 }}>
                        {music.title}
                    </Typography>
                    <Typography variant="h6" color="text.secondary">
                        {music.artist}
                    </Typography>
                    {music.year && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {music.year}
                        </Typography>
                    )}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mt: 3 }}>
                        <LikeButton
                            musicId={music._id}
                            initialLiked={music.liked_by_me ?? false}
                            initialCount={music.likes_count}
                            isAuthenticated={isAuthenticated}
                        />
                        <AddToPlaylistButton musicId={music._id} variant="button" />
                    </Box>
                </Box>
            </Box>

            {/* Player */}
            <AudioPlayer
                musicId={music._id}
                src={music.url}
                canPlay={canPlay}
                initialViews={music.views_count}
                initialGuestRemaining={music.guest_views_remaining ?? null}
            />

            {/* Comments */}
            <CommentsSection
                musicId={music._id}
                initialAuthenticated={isAuthenticated}
            />
        </Box>
    );
}