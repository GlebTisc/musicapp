'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { Add } from '@mui/icons-material';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { showErrorToast } from '@/lib/toast';
import { PlaylistSchema } from '@/schemas/playlist';
import InputText from '../InputText';

export function CreatePlaylistButton() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [pending, setPending] = useState(false);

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
                setOpen(false);
                setName('');
                setDescription('');
                router.refresh();
            }
        } catch (err: unknown) {
            showErrorToast(toApiError(err).message);
        } finally {
            setPending(false);
        }
    };

    return (
        <>
            <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
                New playlist
            </Button>
            <Dialog open={open} onClose={() => !pending && setOpen(false)} maxWidth="sm" fullWidth>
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
                    <Button onClick={() => setOpen(false)} disabled={pending}>Cancel</Button>
                    <Button variant="contained" onClick={submit} disabled={pending || !name.trim()}>
                        {pending ? 'Creating...' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}