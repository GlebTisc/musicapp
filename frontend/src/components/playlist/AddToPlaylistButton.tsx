'use client';

import { useEffect, useState } from 'react';
import {
    IconButton, Menu, MenuItem, ListItemText, Divider, CircularProgress,
} from '@mui/material';
import { PlaylistAdd } from '@mui/icons-material';
import { useAppDispatch } from '@/store/hooks';
import {fetchPlaylists, addTrackToPlaylist } from '@/store/slices/playlistSlice';
import { useAuth } from '@/hooks/auth';
import { PlaylistDTO } from '@/schemas/playlist';
import { CreatePlaylistDialog } from './CreatePlaylistDialog';
import ButtonOutline from '../ButtonOutline';
import { showErrorToast } from '@/lib/toast';
import { usePlaylists } from '@/hooks/playlist';

export function AddToPlaylistButton({ musicId, variant }: { musicId: string; variant?: 'icon' | 'button' }) {
    const dispatch = useAppDispatch();
    const { isAuthenticated } = useAuth();
    const { items: playlists, loaded, isLoading } = usePlaylists();

    const [mounted, setMounted] = useState(false);
    const [anchor, setAnchor] = useState<null | HTMLElement>(null);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    // mounted guard
    if (!mounted || !isAuthenticated) return null;

    const open = async (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();

        setAnchor(e.currentTarget);

        if (!loaded) {
            dispatch(fetchPlaylists());
        }
    };

    const close = () => setAnchor(null);

    const addTo = async (p: PlaylistDTO) => {
        close();
        const result = await dispatch(addTrackToPlaylist({ playlistId: p._id, musicId }));

        if (addTrackToPlaylist.rejected.match(result)) {
            showErrorToast(typeof result.payload === 'string' ? result.payload : 'Failed to add');
        }
    };

    const handleCreated = async (playlist: PlaylistDTO) => {
        setCreateDialogOpen(false);
        const result = await dispatch(addTrackToPlaylist({ playlistId: playlist._id, musicId }));

        if (addTrackToPlaylist.rejected.match(result)) {
            showErrorToast(typeof result.payload === 'string' ? result.payload : 'Failed to add');
        }
    };

    return (
        <>
            {variant === 'button' ? (
                <ButtonOutline variant="outlined" startIcon={<PlaylistAdd />} onClick={open}>
                    Add to playlist
                </ButtonOutline>
            ) : (
                <IconButton
                    size="small"
                    onClick={open}
                    aria-label="Add to playlist"
                    sx={{ bgcolor: 'background.paper', boxShadow: 1, '&:hover': { bgcolor: 'background.paper' } }}
                >
                    <PlaylistAdd fontSize="small" />
                </IconButton>
            )}

            <Menu anchorEl={anchor} open={!!anchor} onClose={close}>
                {isLoading && (
                    <MenuItem disabled>
                        <CircularProgress size={16} sx={{ mr: 1 }} /> Loading...
                    </MenuItem>
                )}
                {!isLoading && playlists.length === 0 && (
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