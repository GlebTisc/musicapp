import { Box } from "@mui/material";
import FieldSkeleton from "@/components/skeletons/FieldSkeleton";

const CARD_WIDTH = 'clamp(120px, 12cqw, 180px)';;

export default function MusicCardSkeleton() {
    return (
        <Box sx={{ width: CARD_WIDTH, flex: "0 0 auto" }}>
            {/* MusicCard */}
            <FieldSkeleton
                variant="rounded"
                width={CARD_WIDTH}
                height={CARD_WIDTH}
                sx={{ mb: 1, borderRadius: 2 }}
            />
            {/* Title */}
            <FieldSkeleton
                variant="text"
                width="85%"
                height={20}
                sx={{ mb: 0.5 }}
            />
            {/* Artist */}
            <FieldSkeleton variant="text" width="60%" height={16} />
        </Box>
    );
}