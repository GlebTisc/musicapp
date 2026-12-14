'use client';

import { useState, useOptimistic, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Box, IconButton, Typography } from '@mui/material';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { showErrorToast } from '@/lib/toast';

type Props = {
    musicId: string;
    initialLiked: boolean;
    initialCount: number;
    isAuthenticated: boolean;
};

type LikeState = { liked: boolean; count: number };

export function LikeButton({
    musicId,
    initialLiked,
    initialCount,
    isAuthenticated,
}: Props) {
    const router = useRouter();

    const [real, setReal] = useState<LikeState>({
        liked: initialLiked,
        count: initialCount,
    });

    const [optimistic, addOptimistic] = useOptimistic<LikeState, boolean>(
        real,
        (state, nextLiked) => ({
            liked: nextLiked,
            count: Math.max(0, state.count + (nextLiked ? 1 : -1)),
        }),
    );

    const [isPending, startTransition] = useTransition();

    const toggle = () => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        if (isPending) return;

        startTransition(async () => {
            const next = !optimistic.liked;
            addOptimistic(next);

            try {
                if (next) {
                    await api.post(`/api/music/${musicId}/like`);
                } else {
                    await api.delete(`/api/music/${musicId}/like`);
                }

                setReal((s) => ({
                    liked: next,
                    count: Math.max(0, s.count + (next ? 1 : -1)),
                }));
            } catch (err: unknown) {
                showErrorToast(`Like failed: ${toApiError(err).message}`)
            }
        });
    };

    return (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            <IconButton
                onClick={toggle}
                disabled={isPending}
                color={optimistic.liked ? 'error' : 'default'}
                aria-label={optimistic.liked ? 'Unlike' : 'Like'}
            >
                {optimistic.liked ? <Favorite /> : <FavoriteBorder />}
            </IconButton>
            <Typography variant="body2" color="text.secondary">
                {optimistic.count}
            </Typography>
        </Box>
    );
}