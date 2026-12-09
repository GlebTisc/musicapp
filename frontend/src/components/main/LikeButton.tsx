"use client"

import { useState, useTransition } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { api } from '@/lib/api';

export function LikeButton({
    musicId, initialLiked, initialCount,
}: {
    musicId: string;
    initialLiked: boolean;
    initialCount: number;
}) {
    const [liked, setLiked] = useState(initialLiked);
    const [count, setCount] = useState(initialCount);
    const [isPending, startTransition] = useTransition();

    const toggle = () => {
        const next = !liked;

        setLiked(next);
        setCount((c) => Math.max(0, c + (next ? 1 : -1)));

        startTransition(async () => {
            try {
                await (next
                    ? api.post(`/api/music/${musicId}/like`)
                    : api.delete(`/api/music/${musicId}/like`));
            } catch {
                setLiked(!next);
                setCount((c) => Math.max(0, c + (next ? -1 : 1)));
            }
        });
    };

    return (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
            <IconButton
                size="small"
                onClick={toggle}
                disabled={isPending}
                color={liked ? 'error' : 'default'}
                aria-label={liked ? 'Unlike' : 'Like'}
            >
                {liked ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
            </IconButton>
            <Typography variant="caption">{count}</Typography>
        </Box>
    );
}