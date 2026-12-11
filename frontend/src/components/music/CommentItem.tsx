'use client';

import { useState } from 'react';
import { Box, IconButton, Typography, Button } from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/auth';
import { CommentSchema, type CommentDTO } from '@/schemas/comment';
import InputText from '../InputText';

type Props = {
    musicId: string;
    comment: CommentDTO;
    isAuthenticated: boolean;
    onDeleted: (id: string) => void;
    onUpdated: (c: CommentDTO) => void;
};

export function CommentItem({ musicId, comment, isAuthenticated, onDeleted, onUpdated }: Props) {
    const { user } = useAuth();
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(comment.text);
    const [pending, setPending] = useState(false);

    const isOwner = user?._id === comment.user_id;
    const isAdmin = user?.role === 'admin';

    const saveEdit = async () => {
        const trimmed = draft.trim();
        if (!trimmed || trimmed === comment.text) {
            setEditing(false);
            return;
        }

        setPending(true);

        try {
            const res = await api.patch(`/api/music/${musicId}/comments/${comment._id}`, { text: trimmed });
            const parsed = CommentSchema.safeParse(res.data.data);
            if (parsed.success) onUpdated(parsed.data);
            setEditing(false);
        } finally {
            setPending(false);
        }
    };

    const remove = async () => {
        setPending(true);

        try {
            await api.delete(`/api/music/${musicId}/comments/${comment._id}`);
            onDeleted(comment._id);
        } finally {
            setPending(false);
        }
    };

    return (
        <Box sx={{ borderBottom: 1, borderColor: 'divider', py: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                <Typography variant="subtitle2" color="text.primary">
                    {comment.username}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {new Date(comment.createdAt).toLocaleString()}
                </Typography>
            </Box>

            {editing ? (
                <Box>
                    <InputText
                        fullWidth
                        multiline
                        minRows={2}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        disabled={pending}
                    />
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 1 }}>
                        <Button size="small" onClick={() => setEditing(false)} disabled={pending}>Cancel</Button>
                        <Button size="small" variant="contained" onClick={saveEdit} disabled={pending}>Save</Button>
                    </Box>
                </Box>
            ) : (
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {comment.text}
                </Typography>
            )}

            {isAuthenticated && !editing && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
                    {isOwner && (
                        <IconButton size="small" onClick={() => setEditing(true)} disabled={pending}>
                            <Edit fontSize="small" />
                        </IconButton>
                    )}
                    {isAdmin && (
                        <IconButton size="small" onClick={remove} disabled={pending} color="error">
                            <Delete fontSize="small" />
                        </IconButton>
                    )}
                </Box>
            )}
        </Box>
    );
}