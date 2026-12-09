"use client"

import { Box, Typography } from '@mui/material';
import { Visibility } from '@mui/icons-material';

export function ViewCounter({ count }: { count: number }) {
    return (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
            <Visibility fontSize="small" color="action" />
            <Typography variant="caption" color="text.secondary">{count}</Typography>
        </Box>
    );
}