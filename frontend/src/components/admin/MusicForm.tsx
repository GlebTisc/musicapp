'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, Divider, LinearProgress, MenuItem, Stack, Typography } from '@mui/material';
import { AudioFile, CalendarMonth, Category as CategoryIcon, Image, Person, TextFormat } from '@mui/icons-material';
import InputText from '@/components/InputText';
import FieldErrors from '@/components/FieldErrors';
import ButtonOutline from '@/components/ButtonOutline';
import { uploadApi } from '@/lib/uploadApi';
import { toApiError, isApiErrorPayload } from '@/lib/apiError';
import { CategoryDTO } from '@/schemas/category';
import { CreateMusicSchema } from '@/schemas/admin';

const MAX_AUDIO_MB = 50;
const MAX_COVER_MB = 5;

type Props = {
    categories: CategoryDTO[];
} & (
        | { mode: 'create' }
        | {
            mode: 'edit';
            musicId: string;
            initial: {
                title: string;
                artist: string;
                category_id: string;
                year?: number | null;
                url?: string | null;
                cover_url?: string | null;
            };
        }
    );

export default function MusicForm(props: Props) {
    const { categories, mode } = props;
    const isEdit = mode === 'edit';
    const initial = isEdit ? props.initial : undefined;
    const musicId = isEdit ? props.musicId : undefined;

    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);

    const [isPending, setIsPending] = useState(false);
    const [progress, setProgress] = useState(0);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [cover, setCover] = useState<File | null>(null);

    const submit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFieldErrors({});
        setFormError(null);

        const form = formRef.current;
        if (!form) return;

        const fd = new FormData(form);
        const meta = {
            title: String(fd.get('title') ?? ''),
            artist: String(fd.get('artist') ?? ''),
            category_id: String(fd.get('category_id') ?? ''),
            year: fd.get('year') || undefined,
        };

        const errors: Record<string, string[]> = {};

        // validate text fields
        const parsed = CreateMusicSchema.safeParse(meta);
        if (!parsed.success) {
            parsed.error.issues.forEach((issue) => {
                const key = issue.path[0]?.toString() ?? '_form';
                (errors[key] ??= []).push(issue.message);
            });
        }

        // validate audio file
        if (!isEdit && !file) {
            (errors.file ??= []).push('Audio file is required');
        }

        if (file && file.size > MAX_AUDIO_MB * 1024 * 1024) {
            (errors.file ??= []).push(`File must be ≤ ${MAX_AUDIO_MB} MB`);
        }

        // validate music cover
        if (cover && cover.size > MAX_COVER_MB * 1024 * 1024) {
            (errors.cover ??= []).push(`Cover must be ≤ ${MAX_COVER_MB} MB`);
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        // build FormData
        const uploadFd = new FormData();
        uploadFd.append('title', meta.title);
        uploadFd.append('artist', meta.artist);
        uploadFd.append('category_id', meta.category_id);
        if (parsed.success && parsed.data.year != null) {
            uploadFd.append('year', String(parsed.data.year));
        }
        if (file) uploadFd.append('file', file);
        if (cover) uploadFd.append('cover', cover);

        const endpoint = isEdit ? `/api/music/${musicId}` : '/api/music';

        setIsPending(true);
        setProgress(0);

        try {
            await uploadApi.post(endpoint, uploadFd, {
                onUploadProgress: (ev) => {
                    if (ev.total) setProgress(Math.round((ev.loaded * 100) / ev.total));
                },
            });
            router.push(`/admin/music?${isEdit ? 'saved' : 'created'}=1`);
            router.refresh();
        } catch (err) {
            const payload = toApiError(err);
            if (isApiErrorPayload(payload) && payload.details?.length) {
                const map: Record<string, string[]> = {};
                payload.details.forEach((d) => (map[d.field] ??= []).push(d.message));
                setFieldErrors(map);
            } else {
                setFormError(isApiErrorPayload(payload) ? payload.message : 'Upload failed');
            }
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Box component="form" ref={formRef} onSubmit={submit} sx={{ width: '100%', maxWidth: 480, p: 2 }}>
            <Stack spacing={2}>
                <InputText
                    label="Title" name="title" startIcon={TextFormat}
                    defaultValue={initial?.title}
                    error={!!fieldErrors.title?.length}
                    helperText={<FieldErrors errors={fieldErrors.title} />}
                    required disabled={isPending}
                />
                <InputText
                    label="Artist" name="artist" startIcon={Person}
                    defaultValue={initial?.artist}
                    error={!!fieldErrors.artist?.length}
                    helperText={<FieldErrors errors={fieldErrors.artist} />}
                    required disabled={isPending}
                />
                <InputText
                    name="category_id" label="Category" select startIcon={CategoryIcon}
                    defaultValue={initial?.category_id ?? ''}
                    error={!!fieldErrors.category_id?.length}
                    helperText={<FieldErrors errors={fieldErrors.category_id} />}
                    required fullWidth disabled={isPending}
                    slotProps={{
                        select: {
                            MenuProps: {
                                disableScrollLock: true
                            }
                        }
                    }}
                >
                    {categories.length === 0 && (
                        <MenuItem value="" disabled>No categories — create one first</MenuItem>
                    )}
                    {categories.map((c) => (
                        <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                    ))}
                </InputText>
                <InputText
                    label="Year" name="year" type="number" startIcon={CalendarMonth}
                    defaultValue={initial?.year ?? ''}
                    error={!!fieldErrors.year?.length}
                    helperText={<FieldErrors errors={fieldErrors.year} />}
                    disabled={isPending}
                />

                <Divider sx={{ my: 1 }} />

                <Typography variant="subtitle2" color="text.primary">Audio file</Typography>
                {isEdit && (
                    <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                        Current: {initial?.url ?? '—'}
                    </Typography>
                )}
                <Button
                    variant="outlined" component="label" disabled={isPending}
                    startIcon={<AudioFile />} color={fieldErrors.file ? 'error' : 'primary'}
                >
                    {file ? file.name : isEdit ? 'Replace audio (optional)' : 'Choose audio file'}
                    <input
                        hidden type="file" accept="audio/*"
                        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                </Button>
                {fieldErrors.file && <FieldErrors errors={fieldErrors.file} />}

                <Divider sx={{ my: 1 }} />

                <Typography variant="subtitle2" color="text.primary">Cover</Typography>
                {isEdit && (
                    <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                        Current: {initial?.cover_url ?? '—'}
                    </Typography>
                )}
                <Button
                    variant="outlined" component="label" disabled={isPending}
                    startIcon={<Image />} color={fieldErrors.cover ? 'error' : 'primary'}
                >
                    {cover ? cover.name : isEdit ? 'Replace cover (optional)' : 'Choose cover (optional)'}
                    <input
                        hidden type="file" accept="image/*"
                        onChange={(e) => setCover(e.target.files?.[0] ?? null)}
                    />
                </Button>
                {fieldErrors.cover && <FieldErrors errors={fieldErrors.cover} />}

                {isPending && <LinearProgress variant="determinate" value={progress} />}

                <Stack direction="row" spacing={2}>
                    <ButtonOutline href="/admin/music" disabled={isPending}>Cancel</ButtonOutline>
                    <Button type="submit" variant="contained" disabled={isPending}>
                        {isPending
                            ? `Uploading… ${progress}%`
                            : isEdit ? 'Save' : 'Create'}
                    </Button>
                </Stack>

                {formError && <Alert severity="error">{formError}</Alert>}
            </Stack>
        </Box>
    );
}