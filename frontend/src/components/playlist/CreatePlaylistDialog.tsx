'use client';

import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { showErrorToast } from '@/lib/toast';
import { PlaylistSchema, PlaylistDTO } from '@/schemas/playlist';
import InputText from '../InputText';

type Props = {
    open: boolean;
    onClose: () => void;
    onCreated?: (playlist: PlaylistDTO) => void;
};

export function CreatePlaylistDialog({ open, onClose, onCreated }: Props) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [pending, setPending] = useState(false);

    const reset = () => {
        setName('');
        setDescription('');
    };

    const handleClose = () => {
        if (!pending) {
            reset();
            onClose();
        }
    };

    const submit = async () => {
        const trimmed = name.trim();
        if (!trimmed) return;
        setPending(true);

        try {
            const res = await api.post('/api/playlist', {
                name: trimmed,
                description: description.trim() || undefined,
            });
            const parsed = PlaylistSchema.safeParse(res.data.data);

            if (parsed.success) {
                onCreated?.(parsed.data);
                reset();
                onClose();
            }
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        } finally {
            setPending(false);
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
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
                <Button onClick={handleClose} disabled={pending}>Cancel</Button>
                <Button variant="contained" onClick={submit} disabled={pending || !name.trim()}>
                    {pending ? 'Creating...' : 'Create'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}