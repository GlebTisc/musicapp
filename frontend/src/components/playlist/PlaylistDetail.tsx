'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, IconButton, Stack, Typography } from '@mui/material';
import { Cancel, Delete, Edit, Save } from '@mui/icons-material';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { showErrorToast } from '@/lib/toast';
import { PlaylistPlayer } from './PlaylistPlayer';
import { PlaylistTrackRow } from './PlaylistTrackRow';
import { PlaylistItemSchema, type PlaylistDTO } from '@/schemas/playlist';
import InputText from '../InputText';

export function PlaylistDetail({ playlist: initial }: { playlist: PlaylistDTO }) {
    const router = useRouter();
    const [playlist, setPlaylist] = useState<PlaylistDTO>(initial);
    const [editMode, setEditMode] = useState(false);
    const [editName, setEditName] = useState(initial.name);
    const [editDescription, setEditDescription] = useState(initial.description ?? '');
    const [pending, setPending] = useState(false);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    const tracks = playlist.tracks ?? [];

    const updatePlaylist = async () => {
        setPending(true);

        try {
            const res = await api.patch(`/api/playlist/${playlist._id}`, {
                name: editName.trim(),
                description: editDescription.trim() || null,
            });
            const parsed = PlaylistItemSchema.safeParse(res.data);

            if (parsed.success) {
                setPlaylist(parsed.data.data);
                setEditMode(false);
            }
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        } finally {
            setPending(false);
        }
    };

    const deletePlaylist = async () => {
        if (!confirm(`Delete playlist "${playlist.name}"?`)) return;
        setPending(true);

        try {
            await api.delete(`/api/playlist/${playlist._id}`);
            router.push('/playlist');
            router.refresh();
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        } finally {
            setPending(false);
        }
    };

    const removeTrack = async (musicId: string) => {
        const removedIndex = tracks.findIndex((t) => t.music_id === musicId);
        setPending(true);

        try {
            await api.delete(`/api/playlist/${playlist._id}/tracks/${musicId}`);
            const newTracks = tracks.filter((t) => t.music_id !== musicId);
            setPlaylist((p) => ({
                ...p,
                tracks: newTracks,
                tracks_count: Math.max(0, p.tracks_count - 1),
            }));

            if (removedIndex === currentIndex) {
                setIsPlaying(false);
                setCurrentIndex(0);
            } else if (removedIndex < currentIndex) {
                setCurrentIndex(currentIndex - 1);
            }
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        } finally {
            setPending(false);
        }
    };

    const reorder = async (direction: 'up' | 'down', index: number) => {
        const newTracks = [...tracks];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        if (swapIndex < 0 || swapIndex >= newTracks.length) return;

        [newTracks[index], newTracks[swapIndex]] = [newTracks[swapIndex], newTracks[index]];
        const newOrder = newTracks.map((t) => t.music_id);
        setPending(true);

        try {
            await api.patch(`/api/playlist/${playlist._id}/reorder`, { music_ids: newOrder });

            const currentMusicId = tracks[currentIndex]?.music_id;
            const newIndex = newTracks.findIndex((t) => t.music_id === currentMusicId);

            setPlaylist(p => ({
                ...p,
                tracks: newTracks.map((t, i) => ({ ...t, position: i })),
            }));

            if (newIndex >= 0) setCurrentIndex(newIndex);
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        } finally {
            setPending(false);
        }
    };

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, width: '100%', maxWidth: 900, mx: 'auto' }}>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                {editMode ? (
                    <Stack spacing={2}>
                        <InputText
                            label="Name" value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            disabled={pending} fullWidth
                        />
                        <InputText
                            label="Description" value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            disabled={pending} fullWidth multiline minRows={2}
                        />
                        <Stack direction="row" spacing={1}>
                            <Button variant="contained" onClick={updatePlaylist} disabled={pending} startIcon={<Save />}>
                                Save
                            </Button>
                            <Button variant="outlined" onClick={() => setEditMode(false)} disabled={pending} startIcon={<Cancel />}>
                                Cancel
                            </Button>
                        </Stack>
                    </Stack>
                ) : (
                    <>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="h4" color="text.primary" sx={{ flex: 1 }}>
                                {playlist.name}
                            </Typography>
                            <IconButton onClick={() => setEditMode(true)} color="primary" aria-label="Edit playlist">
                                <Edit />
                            </IconButton>
                            <IconButton onClick={deletePlaylist} color="error" disabled={pending} aria-label="Delete playlist">
                                <Delete />
                            </IconButton>
                        </Box>
                        {playlist.description && (
                            <Typography variant="body2" color="text.secondary">{playlist.description}</Typography>
                        )}
                        <Typography variant="caption" color="text.secondary">
                            {playlist.tracks_count} tracks
                        </Typography>
                    </>
                )}
            </Box>

            {/* Player */}
            {tracks.length > 0 && (
                <Box sx={{ mb: 3, p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
                    <PlaylistPlayer
                        tracks={tracks}
                        currentIndex={currentIndex}
                        isPlaying={isPlaying}
                        onCurrentIndexChange={setCurrentIndex}
                        onIsPlayingChange={setIsPlaying}
                    />
                </Box>
            )}

            {/* Track list */}
            {tracks.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="body1" color="text.secondary">
                        This playlist is empty. Add tracks from the music page.
                    </Typography>
                </Box>
            ) : (
                <Stack spacing={0}>
                    {tracks.map((track, index) => (
                        <PlaylistTrackRow
                            key={`${track.music_id}-${index}`}
                            track={track}
                            index={index}
                            isCurrent={index === currentIndex}
                            isPlaying={isPlaying && index === currentIndex}
                            onPlay={() => { setCurrentIndex(index); setIsPlaying(true); }}
                            onRemove={editMode ? () => removeTrack(track.music_id) : undefined}
                            onMoveUp={editMode ? () => reorder('up', index) : undefined}
                            onMoveDown={editMode ? () => reorder('down', index) : undefined}
                            disabled={pending}
                        />
                    ))}
                </Stack>
            )}
        </Box>
    );
}