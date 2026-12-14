import { toApiError } from '@/lib/apiError';
import { checkCsrf } from '@/lib/csrf';
import { BACKEND_URL, buildCookieHeader, tryRefreshToken, verifyToken } from '@/lib/jwt';
import { showErrorToast } from '@/lib/toast';
import { NextRequest, NextResponse } from 'next/server';

/**
 * 401 response with cleared auth cookies
 */
function unauthorizedResponse(): NextResponse {
    const response = NextResponse.json(
        { error: 'Unauthorized', message: 'Invalid or expired token', status: 401 },
        { status: 401 },
    );
    response.cookies.delete('accessToken');
    response.cookies.delete('refreshToken');
    return response;
}

/**
 * Pass through upstream response + forward Set-Cookie (backend + refresh)
 */
function createUploadResponse(
    upstreamResponse: Response,
    refreshSetCookies: string[] = [],
): NextResponse {
    const response = new NextResponse(upstreamResponse.body, {
        status: upstreamResponse.status,
        headers: {
            'Content-Type': upstreamResponse.headers.get('content-type') ?? 'application/json',
        },
    });

    upstreamResponse.headers.getSetCookie?.().forEach(cookie => {
        response.headers.append('Set-Cookie', cookie);
    });
    refreshSetCookies.forEach(cookie => {
        response.headers.append('Set-Cookie', cookie);
    });

    return response;
}

async function handleUpload(
    request: NextRequest,
    context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
    const csrfError = checkCsrf(request);
    if (csrfError) return csrfError;

    const { path } = await context.params;
    const apiPath = path.join('/');
    const url = `${BACKEND_URL}/${apiPath}${request.nextUrl.search}`;
    const method = request.method;

    // buffer body once — needed for a possible retry after refresh
    const bodyBuffer = !['GET', 'HEAD'].includes(method)
        ? await request.arrayBuffer()
        : undefined;

    // verify JWT before sending the file upstream
    const accessToken = request.cookies.get('accessToken')?.value;
    const payload = accessToken ? await verifyToken(accessToken) : null;

    let cookieHeader = buildCookieHeader(request);
    let refreshSetCookies: string[] = [];
    let alreadyRefreshed = false;

    if (!payload) {
        // invalid token — try to refresh first
        const refreshResult = await tryRefreshToken(request);

        if (!refreshResult) {
            return unauthorizedResponse();
        }

        cookieHeader = refreshResult.cookieHeader;
        refreshSetCookies = refreshResult.setCookies;
        alreadyRefreshed = true;
    }

    // prepare headers
    const headers = new Headers(request.headers);

    headers.delete('host');
    headers.delete('connection');
    headers.delete('content-length');
    headers.delete('transfer-encoding');

    if (cookieHeader) {
        headers.set('Cookie', cookieHeader);
    } else {
        headers.delete('Cookie');
    }

    let upstreamResponse: Response;
    try {
        upstreamResponse = await fetch(url, {
            method,
            headers,
            body: bodyBuffer,
            cache: 'no-store',
        });
    } catch (error: unknown) {
        showErrorToast(`Upload request failed: ${toApiError(error).message}`)
        return NextResponse.json(
            { error: 'NetworkError', message: 'Backend service unavailable', status: 503 },
            { status: 503 },
        );
    }

    if (upstreamResponse.status === 401) {
        // try refresh + retry only once
        if (!alreadyRefreshed) {
            const refreshResult = await tryRefreshToken(request);

            if (refreshResult) {
                headers.set('Cookie', refreshResult.cookieHeader);
                await upstreamResponse.body?.cancel(); // release unused 401 body

                try {
                    const retryResponse = await fetch(url, {
                        method,
                        headers,
                        body: bodyBuffer,
                        cache: 'no-store',
                    });

                    const response = createUploadResponse(retryResponse, refreshResult.setCookies);
                    if (retryResponse.status === 401) {
                        response.cookies.delete('accessToken');
                        response.cookies.delete('refreshToken');
                    }
                    return response;
                } catch (error) {
                    showErrorToast(`Upload retry failed: ${toApiError(error).message}`);
                    return NextResponse.json(
                        { error: 'NetworkError', message: 'Backend service unavailable', status: 503 },
                        { status: 503 },
                    );
                }
            }
        }

        // refresh failed or we already refreshed — clear tokens
        const response = createUploadResponse(upstreamResponse, refreshSetCookies);
        response.cookies.delete('accessToken');
        response.cookies.delete('refreshToken');
        return response;
    }

    return createUploadResponse(upstreamResponse, refreshSetCookies);
}

export const POST = handleUpload;
export const PUT = handleUpload;
export const PATCH = handleUpload;
export const DELETE = handleUpload;