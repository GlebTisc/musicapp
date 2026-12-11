'use client';

import { useState } from 'react';
import { Box, Button } from '@mui/material';
import { api } from '@/lib/api';
import { type CommentDTO, CommentSchema } from '@/schemas/comment';
import InputText from '../InputText';
import { toApiError } from '@/lib/apiError';

type Props = {
    musicId: string;
    onCreated: (comment: CommentDTO) => void;
};

export function CommentForm({ musicId, onCreated }: Props) {
    const [text, setText] = useState('');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;

        setPending(true);
        setError(null);

        try {
            const res = await api.post(`/api/music/${musicId}/comments`, { text: trimmed });
            const parsed = CommentSchema.safeParse(res.data.data);
            if (parsed.success) onCreated(parsed.data);
            setText('');
        } catch (err: unknown) {
            const payload = toApiError(err);
            setError(payload.message || 'Failed to post comments')
        } finally {
            setPending(false);
        }
    };

    return (
        <Box component="form" onSubmit={submit} sx={{ mb: 3 }}>
            <InputText
                multiline
                minRows={2}
                maxRows={6}
                fullWidth
                placeholder="Write a comment..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={pending}
                error={!!error}
                helperText={error}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <Button type="submit" variant="contained" disabled={pending || !text.trim()}>
                    {pending ? 'Posting...' : 'Post'}
                </Button>
            </Box>
        </Box>
    );
}