import { createRef } from "react";
import type { SnackbarProvider } from "notistack";

export const notistackRef = createRef<SnackbarProvider>();

export function showErrorToast(message: string): void {
    notistackRef.current?.enqueueSnackbar(message, { variant: 'error' });
}