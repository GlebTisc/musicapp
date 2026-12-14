import type { Response } from 'express';
import config from '../config';
import { UserResponse } from 'src/services/authService';
import { SignJWT } from 'jose';

export const cookieOptions = {
    httpOnly: true,
    secure: false, // local development without https
    sameSite: 'lax' as const,
    path: '/',
};

const cookieOptionsWithAge = (maxAge: number) => ({
    ...cookieOptions,
    maxAge
});

/**
 * Set access token cookie in the response
 * 
 * @param res 
 * @param token 
 */
export const setAccessTokenCookie = (res: Response, token: string): void => {
    res.cookie('accessToken', token, cookieOptionsWithAge(config.cookies.accessMaxAge));
};

/**
 * Set refresh token cookie in the response
 * 
 * @param res 
 * @param token 
 */
export const setRefreshTokenCookie = (res: Response, token: string): void => {
    res.cookie('refreshToken', token, cookieOptionsWithAge(config.cookies.refreshMaxAge));
};

/**
 * Sign a JWT token
 * 
 * @param user 
 * @param key 
 * @returns 
 */
export const signToken = async (user: UserResponse, key: CryptoKey): Promise<string> => {
    return await new SignJWT({
        id: user._id.toString(),
        role: user.role,
        username: user.username
    })
        .setProtectedHeader({ alg: 'RS256' })
        .setIssuedAt()
        .setExpirationTime(config.jwt.accessExpiresIn)
        .sign(key);
};