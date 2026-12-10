import SectionSkeleton from "@/components/skeletons/SectionSkeleton";
import { Box } from "@mui/material";

export default function HomeLoading() {
    return (
        <Box sx={{ p: { xs: 2, md: 3 }, width: "100%", maxWidth: 1400 }}>
            <SectionSkeleton />   {/* Popular */}
            <SectionSkeleton />   {/* Most liked */}
            <SectionSkeleton />   {/* category 1 */}
            <SectionSkeleton />   {/* category 2 */}
        </Box>
    );
}