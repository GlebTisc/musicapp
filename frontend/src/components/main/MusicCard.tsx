import Image from 'next/image';
import Link from 'next/link';
import { alpha, Box, Typography } from '@mui/material';
import { PlayArrow } from '@mui/icons-material';
import { MusicDTO } from '@/schemas/music';
import { Route } from 'next';
import { mainTheme } from '@/themes/theme';
import { AddToPlaylistButton } from '../playlist/AddToPlaylistButton';

const CARD_WIDTH = 'clamp(120px, 12cqw, 180px)';

const BG_TRANSITION = mainTheme.transitions.create('background-color', {
    duration: mainTheme.transitions.duration.shortest,
});

const OPACITY_TRANSITION = mainTheme.transitions.create('opacity', {
    duration: mainTheme.transitions.duration.shortest,
});

export default function MusicCard({ music }: { music: MusicDTO }) {
    return (
        <Box sx={{
            width: CARD_WIDTH,
            flex: `0 0 ${CARD_WIDTH}`,
            minWidth: 0,
            maxWidth: CARD_WIDTH,
            position: 'relative'
        }}>
            <Link
                href={`/music/${music._id}` as Route}
                style={{
                    display: 'block',
                    textDecoration: 'none',
                    color: 'inherit',
                    minWidth: 0,
                    width: "100%"
                }}
            >
                <Box
                    sx={{
                        cursor: 'pointer',
                        borderRadius: 2,
                        p: 0.5,
                        transition: BG_TRANSITION,
                        '@media (hover: hover)': {
                            '&:hover': { bgcolor: 'primary.light' },
                            '&:hover .play-overlay': { opacity: 1 },
                        },
                    }}
                >
                    <Box
                        sx={{
                            position: 'relative',
                            width: '100%',
                            aspectRatio: '1 / 1',
                            borderRadius: 2,
                            overflow: 'hidden',
                            mb: 1,
                        }}
                    >
                        <Image
                            src={music.cover_url ?? '/images/default-cover.png'}
                            alt={music.title}
                            fill
                            sizes={CARD_WIDTH}
                            unoptimized
                            style={{ objectFit: 'cover' }}
                        />
                        <Box
                            className="play-overlay"
                            sx={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: alpha(mainTheme.palette.primary.light, 0.7),
                                opacity: 0,
                                transition: OPACITY_TRANSITION,
                            }}
                        >
                            <PlayArrow
                                sx={{
                                    fontSize: 56,
                                    color: 'secondary.light',
                                    filter: `drop-shadow(0 2px 6px ${alpha(mainTheme.palette.secondary.light, 0.5)})`,
                                }}
                            />
                        </Box>
                    </Box>
                    <Typography variant="body2" noWrap title={music.title}>{music.title}</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>{music.artist}</Typography>
                </Box>
            </Link>

            <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 2 }}>
                <AddToPlaylistButton musicId={music._id} />
            </Box>
        </Box>
    );
}