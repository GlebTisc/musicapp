'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography } from '@mui/material';
import { Visibility, Login as LoginIcon } from '@mui/icons-material';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { showErrorToast } from '@/lib/toast';

type Props = {
    musicId: string;
    src: string | null | undefined;
    canPlay: boolean;
    initialViews: number;
    initialGuestRemaining: number | null;
};

export function AudioPlayer({
    musicId, src, canPlay, initialViews, initialGuestRemaining,
}: Props) {
    const router = useRouter();
    const countedRef = useRef(false);

    const [views, setViews] = useState(initialViews);
    const [remaining, setRemaining] = useState(initialGuestRemaining);

    const sendView = async () => {
        try {
            const res = await api.post(`/api/music/${musicId}/view`);
            const data = res.data.data as {
                views_count: number;
                guest_views_remaining: number | null;
            };
            setViews(data.views_count);
            setRemaining(data.guest_views_remaining);
        } catch (err: unknown) {
            showErrorToast(`View failed: ${toApiError(err).message}`)
        }
    };

    const handlePlay = () => {
        if (countedRef.current) return;
        countedRef.current = true;
        sendView();
    };

    const handleEnded = () => {
        // user listened to the song => new view
        countedRef.current = false;
    };

    if (!canPlay || !src) {
        return (
            <Box sx={{ p: 3, textAlign: 'center', bgcolor: 'action.hover', borderRadius: 2, mb: 4 }}>
                <Typography variant="h6" color="text.primary" sx={{ mb: 1 }}>
                    You&apos;ve used your free listening limit
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Sign in to keep listening to unlimited music.
                </Typography>
                <Button variant="contained" startIcon={<LoginIcon />} onClick={() => router.push('/login')}>
                    Sign in
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{ mb: 4 }}>
            <audio
                src={src}
                controls
                style={{ width: '100%' }}
                onPlay={handlePlay}
                onEnded={handleEnded}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                <Visibility fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                    {views} views
                </Typography>
                {remaining !== null && remaining > 0 && (
                    <Typography variant="caption" color="warning.main" sx={{ ml: 2 }}>
                        {remaining} free play{remaining === 1 ? '' : 's'} left — sign in for unlimited
                    </Typography>
                )}
            </Box>
        </Box>
    );
}