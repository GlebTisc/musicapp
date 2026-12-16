import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createAppAsyncThunk } from '../typedThunk';
import { api } from '@/lib/api';
import { toApiError } from '@/lib/apiError';
import { PlaylistDTO, PlaylistListSchema, PlaylistSchema } from '@/schemas/playlist';
import { logout } from './authSlice';

interface PlaylistState {
    items: PlaylistDTO[];
    loaded: boolean;
    isLoading: boolean;
    error: string | null;
}

const initialState: PlaylistState = {
    items: [],
    loaded: false,
    isLoading: false,
    error: null,
};

export const fetchPlaylists = createAppAsyncThunk(
    'playlist/fetch',
    async (_, { rejectWithValue }) => {
        try {
            const res = await api.get('/api/playlist');
            const parsed = PlaylistListSchema.safeParse(res.data);

            if (!parsed.success) return rejectWithValue('Invalid response');

            return parsed.data.data;
        } catch (err: unknown) {
            return rejectWithValue(toApiError(err).message);
        }
    },
);

export const addTrackToPlaylist = createAppAsyncThunk(
    'playlist/addTrack',
    async ({ playlistId, musicId }: { playlistId: string; musicId: string }, { rejectWithValue }) => {
        try {
            await api.post(`/api/playlist/${playlistId}/tracks`, { music_id: musicId });
            return { playlistId };
        } catch (err: unknown) {
            return rejectWithValue(toApiError(err).message);
        }
    },
);

export const createPlaylist = createAppAsyncThunk(
    'playlist/create',
    async ({ name, description, musicId }: { name: string; description?: string; musicId?: string }, { rejectWithValue }) => {
        try {
            const res = await api.post('/api/playlist', { name, description });
            const parsed = PlaylistSchema.safeParse(res.data.data);
            if (!parsed.success) return rejectWithValue('Invalid response');

            const playlist = parsed.data;

            // add clicked music track immediately
            if (musicId) {
                await api.post(`/api/playlist/${playlist._id}/tracks`, { music_id: musicId });
                return { ...playlist, tracks_count: playlist.tracks_count + 1 };
            }

            return playlist;
        } catch (err: unknown) {
            return rejectWithValue(toApiError(err).message);
        }
    },
);

const playlistSlice = createSlice({
    name: 'playlist',
    initialState,
    reducers: {
        clearPlaylists: (state) => {
            state.items = [];
            state.loaded = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // fetch
        builder
            .addCase(fetchPlaylists.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchPlaylists.fulfilled, (state, action: PayloadAction<PlaylistDTO[]>) => {
                state.items = action.payload;
                state.loaded = true;
                state.isLoading = false;
            })
            .addCase(fetchPlaylists.rejected, (state, action) => {
                state.isLoading = false;
                state.error = typeof action.payload === 'string' ? action.payload : 'Failed to load';
            });

        // add track
        builder
            .addCase(addTrackToPlaylist.fulfilled, (state, action) => {
                const { playlistId } = action.payload;
                const playlist = state.items.find((p) => p._id === playlistId);
                if (playlist) playlist.tracks_count += 1;
            });

        // create
        builder.addCase(createPlaylist.fulfilled, (state, action) => {
            state.items = [...state.items, action.payload];
        });

        // reset state on logout
        builder.addCase(logout.fulfilled, (state) => {
            state.items = [];
            state.loaded = false;
            state.error = null;
        });
    },
});

export const { clearPlaylists } = playlistSlice.actions;
export default playlistSlice.reducer;