import { Box } from "@mui/material";
import FieldSkeleton from "@/components/skeletons/FieldSkeleton";
import MusicCardSkeleton from "./MusicCardSkeleton";

export default function SectionSkeleton({ cards = 8 }: { cards?: number }) {
    return (
        <Box sx={{ mb: 4 }}>
            {/* Header of the section */}
            <FieldSkeleton
                variant="text"
                width={180}
                height={40}
                sx={{ mb: 2 }}
            />

            {/* Slider */}
            <Box
                sx={{
                    display: "flex",
                    gap: 2,
                    py: 1,
                    overflow: "hidden",
                }}
            >
                {Array.from({ length: cards }).map((_, i) => (
                    <MusicCardSkeleton key={i} />
                ))}
            </Box>
        </Box>
    );
}