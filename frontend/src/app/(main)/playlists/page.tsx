import { Box, Typography, Button, Card, CardActionArea, CardContent, Chip } from '@mui/material';
import Link from 'next/link';
import { QueueMusic } from '@mui/icons-material';
import { redirect } from 'next/navigation';
import type { Route } from 'next';
import { proxyFetch } from '@/lib/proxyFetch';
import { PlaylistListSchema } from '@/schemas/playlist';
import { CreatePlaylistButton } from '@/components/playlist/CreatePlaylistButton';

export default async function PlaylistsPage() {
    const result = await proxyFetch({
        method: 'GET',
        path: '/api/playlist',
        schema: PlaylistListSchema,
    });

    if (!result.ok) {
        if (result.status === 401) redirect('/login');
        throw new Error(result.message);
    }

    const playlists = result.data.data;

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, width: '100%', maxWidth: 1200, mx: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" color="text.primary">My playlists</Typography>
                <CreatePlaylistButton />
            </Box>

            {playlists.length === 0 ? (
                <Box sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                        No playlists yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Create your first playlist to start organizing your music.
                    </Typography>
                </Box>
            ) : (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 2 }}>
                    {playlists.map((p) => (
                        <Card key={p._id} variant="outlined">
                            <Link
                                href={`/playlists/${p._id}` as Route}
                                style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                            >
                                <CardActionArea>
                                    <CardContent>
                                        <QueueMusic sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                                        <Typography variant="h6" color="text.primary" noWrap>{p.name}</Typography>
                                        {p.description && (
                                            <Typography variant="body2" color="text.secondary" noWrap>
                                                {p.description}
                                            </Typography>
                                        )}
                                        <Chip label={`${p.tracks_count} tracks`} size="small" sx={{ mt: 1 }} />
                                    </CardContent>
                                </CardActionArea>
                            </Link>
                        </Card>
                    ))}
                </Box>
            )}
        </Box>
    );
}