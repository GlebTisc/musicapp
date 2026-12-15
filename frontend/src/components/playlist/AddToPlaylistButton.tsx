'use client';

import { useEffect, useState } from 'react';
import {
    IconButton, Menu, MenuItem, ListItemText, Divider, CircularProgress,
} from '@mui/material';
import { PlaylistAdd } from '@mui/icons-material';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { showErrorToast } from '@/lib/toast';
import { useAuth } from '@/hooks/auth';
import { PlaylistDTO, PlaylistListSchema } from '@/schemas/playlist';
import { CreatePlaylistDialog } from './CreatePlaylistDialog';
import ButtonOutline from '../ButtonOutline';

export function AddToPlaylistButton({ musicId, variant }: { musicId: string, variant?: "icon" | "button" }) {
    const { isAuthenticated } = useAuth();
    const [mounted, setMounted] = useState(false);
    const [anchor, setAnchor] = useState<null | HTMLElement>(null);
    const [playlists, setPlaylists] = useState<PlaylistDTO[]>([]);
    const [loading, setLoading] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    // mounted guard
    if (!mounted || !isAuthenticated) return null;

    const open = async (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();

        setAnchor(e.currentTarget);
        if (playlists.length > 0) return;

        setLoading(true);
        try {
            const res = await api.get('/api/playlist');
            const parsed = PlaylistListSchema.safeParse(res.data);
            if (parsed.success) setPlaylists(parsed.data.data);
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        } finally {
            setLoading(false);
        }
    };

    const close = () => setAnchor(null);

    const addTo = async (p: PlaylistDTO) => {
        close();

        try {
            await api.post(`/api/playlist/${p._id}/tracks`, { music_id: musicId });
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        }
    };

    const handleCreated = async (playlist: PlaylistDTO) => {
        setPlaylists(prev => [...prev, playlist]);
        setCreateDialogOpen(false);

        // add new track to playlist
        try {
            await api.post(`/api/playlist/${playlist._id}/tracks`, { music_id: musicId });
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        }
    };

    return (
        <>
            {variant === 'button' ? (
                <ButtonOutline
                    variant="outlined"
                    startIcon={<PlaylistAdd />}
                    onClick={open}
                >
                    Add to playlist
                </ButtonOutline>
            ) : (
                <IconButton
                    size="small"
                    onClick={open}
                    aria-label="Add to playlist"
                    sx={{
                        bgcolor: 'background.paper',
                        boxShadow: 1,
                        '&:hover': { bgcolor: 'background.paper' },
                    }}
                >
                    <PlaylistAdd fontSize="small" />
                </IconButton>
            )}
            <Menu anchorEl={anchor} open={!!anchor} onClose={close}>
                {loading && (
                    <MenuItem disabled>
                        <CircularProgress size={16} sx={{ mr: 1 }} /> Loading...
                    </MenuItem>
                )}
                {!loading && playlists.length === 0 && (
                    <MenuItem disabled>
                        <ListItemText primary="No playlists yet" />
                    </MenuItem>
                )}
                {playlists.map((p) => (
                    <MenuItem key={p._id} onClick={() => addTo(p)}>
                        <ListItemText primary={p.name} secondary={`${p.tracks_count} tracks`} />
                    </MenuItem>
                ))}
                <Divider />
                <MenuItem onClick={() => { close(); setCreateDialogOpen(true); }}>
                    <ListItemText primary="+ New playlist" />
                </MenuItem>
            </Menu>

            <CreatePlaylistDialog
                open={createDialogOpen}
                onClose={() => setCreateDialogOpen(false)}
                onCreated={handleCreated}
            />
        </>
    );
}