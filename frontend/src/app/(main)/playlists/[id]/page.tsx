import { notFound, redirect } from 'next/navigation';
import { proxyFetch } from '@/lib/proxyFetch';
import { PlaylistItemSchema } from '@/schemas/playlist';
import { PlaylistDetail } from '@/components/playlist/PlaylistDetail';

export default async function PlaylistDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    const result = await proxyFetch({
        method: 'GET',
        path: `/api/playlist/${id}`,
        schema: PlaylistItemSchema,
    });

    if (!result.ok) {
        if (result.status === 404) notFound();
        if (result.status === 401) redirect('/login');
        throw new Error(result.message);
    }

    return <PlaylistDetail playlist={result.data.data} />;
}