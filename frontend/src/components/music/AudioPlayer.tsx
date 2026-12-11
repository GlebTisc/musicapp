'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography } from '@mui/material';
import { Visibility, Login as LoginIcon } from '@mui/icons-material';
import { api } from '@/lib/api';
import { isGuestLimitError, toApiError } from '@/lib/apiError';

type Props = {
    musicId: string;
    src: string | null | undefined;
    canPlay: boolean;
    initialViews: number;
    initialGuestRemaining: number | null;
};

export function AudioPlayer({ musicId, src, canPlay, initialViews, initialGuestRemaining }: Props) {
    const router = useRouter();
    const viewedRef = useRef(false);
    const [views, setViews] = useState(initialViews);
    const [remaining, setRemaining] = useState(initialGuestRemaining);

    const handlePlay = async () => {
        if (viewedRef.current) return;
        viewedRef.current = true;

        try {
            const res = await api.post(`/api/music/${musicId}/view`);
            const data = res.data.data;
            setViews(data.views_count);

            if (data.guest_views_remaining !== undefined && data.guest_views_remaining !== null) {
                setRemaining(data.guest_views_remaining);
            }
        } catch (err: unknown) {
            if (isGuestLimitError(err)) {
                router.push('/login');
            }

            const payload = toApiError(err);
            console.error('Fetching views failed: ', payload.message);
        }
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
                <Button
                    variant="contained"
                    startIcon={<LoginIcon />}
                    onClick={() => router.push(`/login?next=/music/${musicId}`)}
                >
                    Sign in
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{ mb: 4 }}>
            <audio src={src} controls onPlay={handlePlay} style={{ width: '100%' }} />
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