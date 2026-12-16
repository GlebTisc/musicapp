'use client';

import { useState } from 'react';
import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from '@mui/material';
import { useAppDispatch } from '@/store/hooks';
import { createPlaylist } from '@/store/slices/playlistSlice';
import { PlaylistDTO } from '@/schemas/playlist';
import { showErrorToast } from '@/lib/toast';
import InputText from '../InputText';

type Props = {
    open: boolean;
    onClose: () => void;
    onCreated: (playlist: PlaylistDTO) => void;
    musicId?: string;
}

export function CreatePlaylistDialog({ open, onClose, onCreated, musicId }: Props) {
    const dispatch = useAppDispatch();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [pending, setPending] = useState(false);

    const submit = async () => {
        const trimmed = name.trim();
        if (!trimmed) return;

        setPending(true);
        const result = await dispatch(createPlaylist({
            name: trimmed,
            description: description.trim() || undefined,
            musicId,
        }));

        setPending(false);

        if (createPlaylist.fulfilled.match(result)) {
            onCreated(result.payload);
            setName('');
            setDescription('');
        } else {
            showErrorToast(typeof result.payload === 'string' ? result.payload : 'Failed to create');
        }
    };

    return (
        <Dialog open={open} onClose={() => !pending && onClose()} maxWidth="sm" fullWidth>
            <DialogTitle>Create playlist</DialogTitle>
            <DialogContent>
                <InputText
                    autoFocus label="Name" fullWidth margin="normal"
                    value={name} onChange={(e) => setName(e.target.value)}
                    disabled={pending} required
                />
                <InputText
                    label="Description" fullWidth margin="normal" multiline minRows={2}
                    value={description} onChange={(e) => setDescription(e.target.value)}
                    disabled={pending}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={pending}>Cancel</Button>
                <Button variant="contained" onClick={submit} disabled={pending || !name.trim()}>
                    {pending ? 'Creating...' : 'Create'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}