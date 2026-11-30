import axios, { AxiosError } from "axios";

export const uploadApi = axios.create({
    baseURL: '/api/upload',
    headers: { Accept: 'application/json' }
});

uploadApi.interceptors.request.use((config) => {
    // CSRF protection
    config.headers['X-Requested-With'] = 'XMLHttpRequest';
    return config;
});

uploadApi.interceptors.response.use(
    (r) => r,
    (error: AxiosError) => {
        if (error.response?.status === 401 && typeof window !== 'undefined') {
            const path = window.location.pathname;

            if (path !== '/login' && path !== '/register') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    },
);