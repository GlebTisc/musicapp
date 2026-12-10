import Image from 'next/image';
import { Box, Typography } from '@mui/material';
import { MusicDTO } from '@/schemas/music';

const CARD_WIDTH = 'clamp(120px, 12cqw, 180px)';

export default function MusicCard({ music }: { music: MusicDTO }) {
    return (
        <Box
            sx={{
                width: CARD_WIDTH,
                flex: `0 0 ${CARD_WIDTH}`,
                scrollSnapAlign: 'start',
                cursor: 'pointer',
            }}
        >
            <Box
                sx={{
                    position: 'relative',
                    width: CARD_WIDTH,
                    height: CARD_WIDTH,
                    borderRadius: 2,
                    overflow: 'hidden',
                    mb: 1,
                }}
            >
                <Image
                    src={music.cover_url ?? '/images/default-cover.png'}
                    alt={music.title}
                    fill
                    sizes={`${CARD_WIDTH}px`}
                    unoptimized
                    style={{ objectFit: 'cover' }}
                />
            </Box>
            <Typography variant="body2" noWrap title={music.title}>
                {music.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
                {music.artist}
            </Typography>
        </Box>
    );
}