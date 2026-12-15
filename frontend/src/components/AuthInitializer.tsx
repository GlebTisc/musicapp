'use client';

import { useEffect, useRef } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { checkAuth } from '@/store/slices/authSlice';

export function AuthInitializer() {
    const dispatch = useAppDispatch();
    const initialized = useRef(false);

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;
        dispatch(checkAuth());
    }, [dispatch]);

    return null;
}