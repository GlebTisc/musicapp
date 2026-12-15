'use client';

import { forwardRef } from 'react';
import { SnackbarProvider, type CustomContentProps } from 'notistack';
import { Alert, type AlertColor } from '@mui/material';
import { notistackRef } from '@/lib/toast';

const CustomAlert = forwardRef<HTMLDivElement, CustomContentProps>(
    function CustomAlert(
        {
            id,
            message,
            variant,
            action,
            style,
            // notistack-specific props - do not attach to the component
            anchorOrigin,
            autoHideDuration,
            hideIconVariant,
            iconVariant,
            persist,
            ...props
        },
        ref,
    ) {
        const actionNode = typeof action === 'function' ? action(id) : action;

        return (
            <Alert
                ref={ref}
                severity={variant as AlertColor}
                variant="filled"
                action={actionNode}
                style={style}
                {...props}
                sx={{
                    whiteSpace: 'pre-line',
                    minWidth: 320,
                    boxShadow: 3,
                }}
            >
                {message}
            </Alert>
        );
    }
);

export default function ToastProvider({ children }: { children: React.ReactNode }) {
    return (
        <SnackbarProvider
            ref={notistackRef}
            maxSnack={3}
            autoHideDuration={5000}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            Components={{
                error: CustomAlert,
                success: CustomAlert,
                info: CustomAlert,
                warning: CustomAlert,
                default: CustomAlert,
            }}
        >
            {children}
        </SnackbarProvider>
    );
}