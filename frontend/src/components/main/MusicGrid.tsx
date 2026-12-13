// MusicGrid.tsx
import { Box } from '@mui/material';
import MusicCard from './MusicCard';
import type { MusicDTO } from '@/schemas/music';

export default function MusicGrid({ musicList }: { musicList: MusicDTO[] }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 2,
            }}
        >
            {musicList.map((music) => (
                <MusicCard key={music._id} music={music} />
            ))}
        </Box>
    );
}