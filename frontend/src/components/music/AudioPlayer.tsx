'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, IconButton, Slider, Typography } from '@mui/material';
import { Pause, PlayArrow, Visibility, Login as LoginIcon } from '@mui/icons-material';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { showErrorToast } from '@/lib/toast';
import formatTime from '@/lib/formatAudioTime';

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
    const audioRef = useRef<HTMLAudioElement>(null);
    const countedRef = useRef(false);

    const [views, setViews] = useState(initialViews);
    const [remaining, setRemaining] = useState(initialGuestRemaining);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [scrubTime, setScrubTime] = useState<number | null>(null);

    // set src
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !src) return;

        audio.src = src;
        setCurrentTime(0);
        setDuration(0);
        setScrubTime(null);
        setIsPlaying(false);
        countedRef.current = false;
    }, [src]);

    // view tracking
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
            showErrorToast(`View failed: ${toApiError(err).message}`);
        }
    };

    const handlePlay = () => {
        if (countedRef.current) return;
        countedRef.current = true;
        sendView();
    };

    const handleEnded = () => {
        countedRef.current = false;
        setIsPlaying(false);
    };

    // play / pause
    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play().catch(() => {
                setIsPlaying(false);
            });
        }
    };

    // progress
    const handleTimeUpdate = () => {
        const audio = audioRef.current;
        if (!audio || scrubTime !== null) return;
        setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
        const audio = audioRef.current;
        if (!audio) return;
        const d = audio.duration;
        setDuration(Number.isFinite(d) ? d : 0);
    };

    const handleSeekChange = (_: Event, value: number | number[]) => {
        setScrubTime(Array.isArray(value) ? value[0] : value);
    };

    const handleSeekCommit = (_: Event | React.SyntheticEvent, value: number | number[]) => {
        const v = Array.isArray(value) ? value[0] : value;
        const audio = audioRef.current;
        if (audio) audio.currentTime = v;
        setCurrentTime(v);
        setScrubTime(null);
    };

    // guest limit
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

    const displayTime = scrubTime ?? currentTime;
    const canSeek = duration > 0;

    return (
        <Box sx={{ mb: 4 }}>
            {/* Controls */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton onClick={togglePlay} color="primary" aria-label={isPlaying ? 'Pause' : 'Play'}>
                    {isPlaying ? <Pause /> : <PlayArrow />}
                </IconButton>

                <Typography variant="caption" color="text.secondary" sx={{ minWidth: 36, textAlign: 'right' }}>
                    {formatTime(displayTime)}
                </Typography>

                <Slider
                    size="small"
                    min={0}
                    max={duration || 0}
                    step={0.1}
                    value={Math.min(displayTime, duration || 0)}
                    onChange={handleSeekChange}
                    onChangeCommitted={handleSeekCommit}
                    disabled={!canSeek}
                    aria-label="Seek"
                    sx={{ flex: 1, mx: 1 }}
                />

                <Typography variant="caption" color="text.secondary" sx={{ minWidth: 36 }}>
                    {formatTime(duration)}
                </Typography>
            </Box>

            {/* Views / remaining */}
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

            <audio
                ref={audioRef}
                onPlay={() => {
                    setIsPlaying(true);
                    handlePlay();
                }}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                    setIsPlaying(false);
                    handleEnded();
                }}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                preload="metadata"
                style={{ display: 'none' }}
            />
        </Box>
    );
}