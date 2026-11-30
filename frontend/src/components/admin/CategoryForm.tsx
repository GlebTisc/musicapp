"use client"

import { useActionState } from 'react';
import { Alert, Box, Button, Stack } from '@mui/material';
import { TextFormat, Link as LinkIcon } from '@mui/icons-material';
import InputText from '@/components/InputText';
import FieldErrors from '@/components/FieldErrors';
import ButtonOutline from '@/components/ButtonOutline';
import type { FormState } from '@/app/(main)/admin/actions';

type Props = {
    action: (prev: FormState, formData: FormData) => Promise<FormState>;
    mode: 'create' | 'edit';
    initial?: { name?: string; slug?: string };
};

export default function CategoryForm({ action, mode, initial }: Props) {
    const [state, formAction, isPending] = useActionState(action, null);

    return (
        <Box component="form" action={formAction} sx={{ width: '100%', maxWidth: 480, p: 2 }}>
            <Stack spacing={2}>
                {state?.formError && <Alert severity="error">{state.formError}</Alert>}

                <InputText
                    label="Name"
                    name="name"
                    defaultValue={initial?.name}
                    startIcon={TextFormat}
                    error={!!state?.fieldErrors?.name?.length}
                    helperText={<FieldErrors errors={state?.fieldErrors?.name} />}
                    required
                    disabled={isPending}
                />
                <InputText
                    label="Slug"
                    name="slug"
                    defaultValue={initial?.slug}
                    startIcon={LinkIcon}
                    error={!!state?.fieldErrors?.slug?.length}
                    helperText={
                        state?.fieldErrors?.slug?.length
                            ? <FieldErrors errors={state?.fieldErrors?.slug} />
                            : 'Lowercase letters, digits and hyphens'
                    }
                    required
                    disabled={isPending}
                />

                <Stack direction="row" spacing={2}>
                    <ButtonOutline href="/admin/categories" disabled={isPending}>
                        Cancel
                    </ButtonOutline>
                    <Button type="submit" variant="contained" disabled={isPending}>
                        {isPending ? 'Saving...' : mode === 'create' ? 'Create' : 'Save'}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
}