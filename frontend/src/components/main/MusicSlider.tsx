'use client';

import { useRef } from 'react';
import { Box, IconButton, useMediaQuery } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';

export default function MusicSlider({ children }: { children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const canHover = useMediaQuery('(hover: hover)');

    const scroll = (dir: 1 | -1) => {
        if (!ref.current) return;
        ref.current.scrollBy({
            left: dir * ref.current.clientWidth * 0.8,
            behavior: 'smooth',
        });
    };

    const arrowSx = {
        position: 'absolute',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 2,
        bgcolor: 'background.paper',
        boxShadow: 1,
        '&:hover': { bgcolor: 'background.paper' },
    } as const;

    return (
        <Box sx={{ position: 'relative' }}>
            {canHover && (
                <IconButton onClick={() => scroll(-1)} sx={{ ...arrowSx, left: -16 }}>
                    <ChevronLeft />
                </IconButton>
            )}
            <Box
                ref={ref}
                sx={{
                    display: 'flex',
                    gap: 2,
                    overflowX: 'auto',
                    scrollSnapType: 'x mandatory',
                    scrollBehavior: 'smooth',
                    py: 1,
                    '&::-webkit-scrollbar': { display: 'none' },
                    scrollbarWidth: 'none',
                }}
            >
                {children}
            </Box>
            {canHover && (
                <IconButton onClick={() => scroll(1)} sx={{ ...arrowSx, right: -16 }}>
                    <ChevronRight />
                </IconButton>
            )}
        </Box>
    );
}