import { Box, Typography } from '@mui/material';
import MusicSlider from './MusicSlider';
import MusicCard from './MusicCard';
import type { MusicDTO } from '@/schemas/music';

export default function Section({ title, musicList }: { title: string; musicList: MusicDTO[] }) {
    if (musicList.length === 0) return null;

    return (
        <Box sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
                {title}
            </Typography>
            <MusicSlider>
                {musicList.map((music) => (
                    <MusicCard key={music._id} music={music} />
                ))}
            </MusicSlider>
        </Box>
    );
}