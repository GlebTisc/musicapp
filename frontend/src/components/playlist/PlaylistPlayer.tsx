'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, IconButton, Slider, Typography } from '@mui/material';
import { Pause, PlayArrow, SkipNext, SkipPrevious } from '@mui/icons-material';
import { api } from '@/lib/api';
import { PlaylistTrackDTO } from '@/schemas/playlist';
import formatTime from '@/lib/formatAudioTime';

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
    const current = tracks[currentIndex];

    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [scrubTime, setScrubTime] = useState<number | null>(null);

    // change tracks and reset the state
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !current?.music.url) return;

        audio.src = current.music.url;
        setCurrentTime(0);
        setDuration(0);
        setScrubTime(null);
    }, [currentIndex, current?.music.url]);

    // play / pause
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !current?.music.url) return;

        if (isPlaying) {
            if (audio.paused) audio.play().catch(() => onIsPlayingChange(false));
        } else if (!audio.paused) {
            audio.pause();
        }
    }, [isPlaying, currentIndex, current?.music.url, onIsPlayingChange]);

    // view tracking
    useEffect(() => {
        if (!current) return;
        api.post(`/api/music/${current.music._id}/view`).catch(() => { });
    }, [current?.music._id]);

    const handleEnded = () => {
        if (currentIndex < tracks.length - 1) {
            onCurrentIndexChange(currentIndex + 1);
        } else {
            onIsPlayingChange(false);
        }
    };

    // update audio time
    const handleTimeUpdate = () => {
        const audio = audioRef.current;
        if (!audio || scrubTime !== null) return;
        setCurrentTime(audio.currentTime);
    };

    // get duration from metadata
    const handleLoadedMetadata = () => {
        const audio = audioRef.current;
        if (!audio) return;
        const d = audio.duration;
        setDuration(Number.isFinite(d) ? d : 0);
    };

    // seek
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

    if (!current) return null;

    const displayTime = scrubTime ?? currentTime;
    const canSeek = duration > 0;

    return (
        <Box>
            {/* Controls */}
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

            {/* Progress + seek */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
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
                    sx={{ flex: 1 }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ minWidth: 36 }}>
                    {formatTime(duration)}
                </Typography>
            </Box>

            <audio
                ref={audioRef}
                onEnded={handleEnded}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                preload="metadata"
                style={{ display: 'none' }}
            />
        </Box>
    );
}