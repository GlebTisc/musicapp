'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, IconButton, LinearProgress, Typography } from '@mui/material';
import { Pause, PlayArrow, SkipNext, SkipPrevious } from '@mui/icons-material';
import { api } from '@/lib/api';
import { PlaylistTrackDTO } from '@/schemas/playlist';

type Props = {
    tracks: PlaylistTrackDTO[];
    currentIndex: number;
    isPlaying: boolean;
    onCurrentIndexChange: (index: number) => void;
    onIsPlayingChange: (playing: boolean) => void;
};

export function PlaylistPlayer({
    tracks, currentIndex, isPlaying, onCurrentIndexChange, onIsPlayingChange,
}: Props) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [progress, setProgress] = useState(0);
    const current = tracks[currentIndex];

    // change track
    useEffect(() => {
        const audio = audioRef.current;

        if (!audio || !current?.music.url) return;

        audio.src = current.music.url;
        setProgress(0);
    }, [currentIndex, current?.music.url]);

    // play/pause
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !current?.music.url) return;

        if (isPlaying) {
            if (audio.paused) audio.play().catch(() => onIsPlayingChange(false));
        } else if (!audio.paused) {
            audio.pause();
        }
    }, [isPlaying, currentIndex, current?.music.url, onIsPlayingChange]);

    // view tracking (on track change)
    useEffect(() => {
        if (!current) return;

        api.post(`/api/music/${current.music._id}/view`).catch(() => {});
    }, [current?.music._id]);

    const handleEnded = () => {
        if (currentIndex < tracks.length - 1) {
            onCurrentIndexChange(currentIndex + 1);
        } else {
            onIsPlayingChange(false);
        }
    };

    const handleTimeUpdate = () => {
        const audio = audioRef.current;
        if (!audio || !audio.duration) return;
        setProgress((audio.currentTime / audio.duration) * 100);
    };

    if (!current) return null;

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton onClick={() => onCurrentIndexChange(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}>
                    <SkipPrevious />
                </IconButton>
                <IconButton onClick={() => onIsPlayingChange(!isPlaying)} color="primary">
                    {isPlaying ? <Pause /> : <PlayArrow />}
                </IconButton>
                <IconButton onClick={() => onCurrentIndexChange(Math.min(tracks.length - 1, currentIndex + 1))} disabled={currentIndex >= tracks.length - 1}>
                    <SkipNext />
                </IconButton>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" noWrap>
                        {current.music.title} — {current.music.artist}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {currentIndex + 1} / {tracks.length}
                    </Typography>
                </Box>
            </Box>

            <LinearProgress variant="determinate" value={progress} sx={{ mt: 1 }} />
            
            <audio
                ref={audioRef}
                onEnded={handleEnded}
                onTimeUpdate={handleTimeUpdate}
                preload="metadata"
                style={{ display: 'none' }}
            />
        </Box>
    );
}