'use client'

import Image from 'next/image';
import { Box, IconButton, Typography } from '@mui/material';
import {
    ArrowDownward, ArrowUpward, Delete, Pause, PlayArrow,
} from '@mui/icons-material';
import { PlaylistTrackDTO } from '@/schemas/playlist';

type Props = {
    track: PlaylistTrackDTO;
    index: number;
    isCurrent?: boolean;
    isPlaying?: boolean;
    onPlay?: () => void;
    onRemove?: () => void;
    onMoveUp?: () => void;
    onMoveDown?: () => void;
    disabled?: boolean;
};

export function PlaylistTrackRow({
    track, index, isCurrent, isPlaying, onPlay, onRemove, onMoveUp, onMoveDown, disabled,
}: Props) {
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1,
                borderRadius: 1,
                bgcolor: isCurrent ? 'action.selected' : 'transparent',
                '&:hover': { bgcolor: 'action.hover' },
                transition: 'background-color 0.15s',
            }}
        >
            <IconButton size="small" onClick={onPlay} disabled={disabled} aria-label="Play">
                {isPlaying ? <Pause fontSize="small" /> : <PlayArrow fontSize="small" />}
            </IconButton>
            <Typography variant="caption" color="text.secondary" sx={{ width: 24, textAlign: 'right' }}>
                {index + 1}
            </Typography>
            <Box sx={{ width: 40, height: 40, borderRadius: 1, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                <Image
                    src={track.music.cover_url ?? '/images/default-cover.png'}
                    alt={track.music.title}
                    fill
                    sizes="40px"
                    unoptimized
                    style={{ objectFit: 'cover' }}
                />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" noWrap>{track.music.title}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap>{track.music.artist}</Typography>
            </Box>
            {onMoveUp && (
                <IconButton size="small" onClick={onMoveUp} disabled={disabled || index === 0} aria-label="Move up">
                    <ArrowUpward fontSize="small" />
                </IconButton>
            )}
            {onMoveDown && (
                <IconButton size="small" onClick={onMoveDown} disabled={disabled} aria-label="Move down">
                    <ArrowDownward fontSize="small" />
                </IconButton>
            )}
            {onRemove && (
                <IconButton size="small" onClick={onRemove} disabled={disabled} color="error" aria-label="Remove">
                    <Delete fontSize="small" />
                </IconButton>
            )}
        </Box>
    );
}