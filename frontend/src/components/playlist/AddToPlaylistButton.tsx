'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    IconButton, Menu, MenuItem, ListItemText, Divider, CircularProgress,
} from '@mui/material';
import { PlaylistAdd } from '@mui/icons-material';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { showErrorToast } from '@/lib/toast';
import { useAuth } from '@/hooks/auth';
import { PlaylistDTO, PlaylistListSchema, PlaylistSchema } from '@/schemas/playlist';

export function AddToPlaylistButton({ musicId }: { musicId: string }) {
    const router = useRouter();
    const { isAuthenticated } = useAuth();
    const [anchor, setAnchor] = useState<null | HTMLElement>(null);
    const [playlists, setPlaylists] = useState<PlaylistDTO[]>([]);
    const [loading, setLoading] = useState(false);

    const open = async (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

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

    const createAndAdd = async () => {
        close();
        const name = window.prompt('New playlist name:');

        if (!name?.trim()) return;
        
        try {
            const res = await api.post('/api/playlist', { name: name.trim() });
            const parsed = PlaylistSchema.safeParse(res.data.data);

            if (!parsed.success) return;

            await api.post(`/api/playlist/${parsed.data._id}/tracks`, { music_id: musicId });
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        }
    };

    return (
        <>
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
                <MenuItem onClick={createAndAdd}>
                    <ListItemText primary="+ New playlist" />
                </MenuItem>
            </Menu>
        </>
    );
}