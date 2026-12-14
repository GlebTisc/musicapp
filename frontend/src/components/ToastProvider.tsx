import { notistackRef } from "@/lib/toast";
import { Alert } from "@mui/material";
import { SnackbarProvider, VariantType } from "notistack";
import React from "react";

interface CustomSnackbarProps {
    id: string;
    message: React.ReactNode;
    variant: VariantType;
    onClose?: () => void;
    className?: string;
}

// error toast
function ErrorAlert({ message, onClose }: CustomSnackbarProps) {
    return (
        <Alert severity="error" variant="filled" onClose={onClose} sx={{ minWidth: "300px", whiteSpace: 'pre-line' }}>
            {message}
        </Alert>
    );
}

// success toast
function SuccessAlert({ message, onClose }: CustomSnackbarProps) {
    return (
        <Alert severity="success" variant="filled" onClose={onClose} sx={{ whiteSpace: 'pre-line', minWidth: 320 }}>
            {message}
        </Alert>
    );
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
    return (
        <SnackbarProvider
            ref={notistackRef}
            maxSnack={3}
            autoHideDuration={5000}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            Components={{
                error: ErrorAlert,
                success: SuccessAlert,
            }}
        >
            {children}
        </SnackbarProvider>
    );
}