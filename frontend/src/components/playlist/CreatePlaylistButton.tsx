'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@mui/material';
import { Add } from '@mui/icons-material';
import { CreatePlaylistDialog } from './CreatePlaylistDialog';

export function CreatePlaylistButton() {
    const router = useRouter();
    const [open, setOpen] = useState(false);

    const handleCreated = () => {
        router.refresh();
    };

    return (
        <>
            <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
                New playlist
            </Button>
            <CreatePlaylistDialog
                open={open}
                onClose={() => setOpen(false)}
                onCreated={handleCreated}
            />
        </>
    );
}