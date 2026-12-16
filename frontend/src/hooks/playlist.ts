import { useAppSelector } from '@/store/hooks';

export function usePlaylists() {
    const { items, loaded, isLoading, error } = useAppSelector((state) => state.playlist);
    return { items, loaded, isLoading, error };
}