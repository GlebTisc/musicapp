'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, Input, IconButton } from '@mui/material';
import { Search } from '@mui/icons-material';

export default function SearchBar() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlQuery = searchParams.get('q') ?? '';

    const [value, setValue] = useState(urlQuery);

    useEffect(() => { setValue(urlQuery); }, [urlQuery]);

    const submit = (e: React.SubmitEvent) => {
        e.preventDefault();
        const trimmed = value.trim();

        if (!trimmed) {
            router.push('/search');
            return;
        }

        router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    };

    return (
        <Box
            component="form"
            onSubmit={submit}
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                paddingInline: 2,
                width: { xs: '100%', md: '400px' },
            }}
        >
            <Input
                placeholder="Type the name of a song..."
                value={value}
                onChange={(e) => setValue(e.target.value)}
                sx={{
                    backgroundColor: "primary.light",
                    borderRadius: "5px",
                    padding: "0 10px"
                }}
                fullWidth
                inputProps={{ 'aria-label': 'Search music' }}
            />
            <IconButton type="submit" aria-label="Search">
                <Search />
            </IconButton>
        </Box>
    );
}