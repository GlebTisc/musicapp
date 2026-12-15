'use client'

import { useEffect, useRef, useState } from 'react';
import { Box, Button, Typography, Alert } from '@mui/material';
import { api } from '@/lib/api';
import { CommentItem } from './CommentItem';
import { CommentForm } from './CommentForm';
import { CommentListSchema } from '@/schemas/crud';
import { CommentDTO } from '@/schemas/comment';
import { toApiError } from '@/lib/apiError';
import { useAuth } from '@/hooks/auth';
import { useRouter } from 'next/navigation';

type Props = {
    musicId: string;
    initialAuthenticated: boolean;
};

export function CommentsSection({ musicId, initialAuthenticated }: Props) {
    const router = useRouter();
    const [comments, setComments] = useState<CommentDTO[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const auth = useAuth();
    const isAuthenticated = auth.isLoading ? initialAuthenticated : auth.isAuthenticated;
    const wasAuth = useRef(isAuthenticated);

    // refresh the tree if tokens expired
    useEffect(() => {
        if (!auth.isLoading && isAuthenticated && !wasAuth.current) {
            router.refresh();
        }
        wasAuth.current = isAuthenticated;
    }, [isAuthenticated, auth.isLoading, router]);

    const load = async (pageNum: number) => {
        setLoading(true);
        setError(null);

        try {
            const res = await api.get(`/api/music/${musicId}/comments?page=${pageNum}`);
            const parsed = CommentListSchema.safeParse(res.data);

            if (!parsed.success) {
                setError('Failed to parse comments');
                return;
            }

            const total = parsed.data.data.total ?? 0;
            const items = parsed.data.data.items ?? [];

            setTotal(total);
            setComments((prev) => pageNum === 1 ? items : [...prev, ...items]);
            setPage(pageNum);
        } catch (err: unknown) {
            setError(toApiError(err).message || 'Failed to load comments')
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(1); }, [musicId]);

    const handleCreated = (c: CommentDTO) => {
        setComments((prev) => [c, ...prev]);
        setTotal((total) => total + 1);
    };

    const handleDeleted = (id: string) => {
        setComments((prev) => prev.filter((c) => c._id !== id));
        setTotal((total) => Math.max(0, total - 1));
    };

    return (
        <Box sx={{ mt: 6 }}>
            <Typography variant="h5" color="text.primary" sx={{ mb: 2 }}>
                Comments {total > 0 && `(${total})`}
            </Typography>

            {isAuthenticated ? (
                <CommentForm musicId={musicId} onCreated={handleCreated} />
            ) : (
                <Alert severity="info" sx={{ mb: 2 }}>
                    <Typography variant="body2">
                        Sign in to post a comment.&nbsp;
                        <a href={'/login'}>Sign in</a>
                    </Typography>
                </Alert>
            )}

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {comments.length === 0 && !loading && (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                    No comments yet. Be the first!
                </Typography>
            )}

            {comments.map((c) => (
                <CommentItem
                    key={c._id}
                    musicId={musicId}
                    comment={c}
                    isAuthenticated={isAuthenticated}
                    onDeleted={handleDeleted}
                    onUpdated={(updated) => setComments((prev) =>
                        prev.map((x) => x._id === updated._id ? updated : x)
                    )}
                />
            ))}

            {comments.length < total && (
                <Box sx={{ textAlign: 'center', mt: 2 }}>
                    <Button onClick={() => load(page + 1)} disabled={loading}>
                        {loading ? 'Loading...' : 'Load more'}
                    </Button>
                </Box>
            )}
        </Box>
    );
}