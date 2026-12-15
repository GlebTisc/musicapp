export function isTokenPayload(payload: unknown): payload is { id: string } {
    // check that payload is object
    if (typeof payload !== 'object' || payload === null) {
        return false;
    }

    const obj = payload as Record<string, unknown>;
    return typeof obj.id === 'string';
}

export type JwtExpiredError = {
    name: 'JWTExpired';
    code: 'ERR_JWT_EXPIRED';
    message: string;
};

export function isJoseError(error: unknown): error is { code: string; name: string; message: string } {
    if (typeof error !== 'object' || error === null) return false;
    const e = error as Record<string, unknown>;
    return typeof e.code === 'string' && e.code.startsWith('ERR_JWT_');
}

export function isJwtExpiredError(error: unknown): error is JwtExpiredError {
    if (typeof error !== 'object' || error === null) return false;
    const e = error as Record<string, unknown>;

    return (
        e.code === 'ERR_JWT_EXPIRED' &&
        e.name === 'JWTExpired' &&
        typeof e.message === 'string'
    );
}