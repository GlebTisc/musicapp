import crypto from 'crypto';
import RefreshToken from '../models/RefreshToken';
import config from '../config';
import { AuthenticationError, TokenExpiredError } from '../utils/errors';
import { SignJWT } from 'jose';
import { getPrivateKey } from 'src/utils/keys';
import { signToken } from 'src/utils/cookies';
import { extractUserFields, UserResponse } from './authService';
import User from 'src/models/User';

const GRACE_MS = 10_000;

const generateRefreshTokenValue = () => crypto.randomBytes(40).toString('hex');
const generateFamily = () => crypto.randomBytes(20).toString('hex');

/**
 * Create access + refresh tokens
 * 
 * @param userId
 * @returns 
 */
export const createTokenPair = async (userId: string, role: 'admin' | 'user', username: string) => {
    const key = await getPrivateKey();

    const accessToken = await new SignJWT({
        id: userId,
        role: role,
        username: username
    })
        .setProtectedHeader({ alg: 'RS256' })
        .setIssuedAt()
        .setExpirationTime(config.jwt.accessExpiresIn)
        .sign(key)
        ;

    const refreshTokenValue = generateRefreshTokenValue();
    const family = generateFamily();

    const sessionExpiresAt = new Date(Date.now() + config.cookies.refreshMaxAge);

    await RefreshToken.create({
        token: refreshTokenValue,
        userId,
        family,
        isRevoked: false,
        sessionExpiresAt,
    });

    return { accessToken, refreshToken: refreshTokenValue };
};

/**
 * Refresh access and JWT tokens
 * 
 * @param oldRefreshToken 
 * @returns 
 */
export async function refreshAccessToken(oldRefreshToken: string) {
    // find the token and revoke it (it will be rotated)
    const rotated = await RefreshToken.findOneAndUpdate(
        {
            token: oldRefreshToken,
            isRevoked: false,
            sessionExpiresAt: { $gt: new Date() },
        },
        {
            $set: { isRevoked: true, revokedAt: new Date() },
        },
        { new: true },
    );

    // check why the token wasn't found
    if (!rotated) {
        const existing = await RefreshToken.findOne({ token: oldRefreshToken });

        if (!existing) {
            throw new AuthenticationError('Invalid refresh token');
        }

        if (existing.isRevoked) {
            const revokedAt = existing.revokedAt?.getTime?.() ?? 0;
            const isRace = revokedAt > 0 && Date.now() - revokedAt < GRACE_MS;

            if (isRace) {
                // if race winner has already created a new token - return it
                const fresh = await RefreshToken.findOne({
                    family: existing.family,
                    isRevoked: false,
                    sessionExpiresAt: { $gt: new Date() },
                });

                if (fresh) {
                    const user: UserResponse | null = await User.findById(fresh.userId);

                    if (user) {
                        const accessToken = await signToken(user, await getPrivateKey());
                        return { accessToken, refreshToken: fresh.token };
                    }
                }
            }

            // if refresh token is being reused - revoke the whole family
            await RefreshToken.updateMany(
                { family: existing.family },
                { $set: { isRevoked: true } },
            );
            throw new AuthenticationError('Refresh token reuse detected');
        }

        if (existing.sessionExpiresAt < new Date()) {
            await RefreshToken.updateMany(
                { family: existing.family },
                { $set: { isRevoked: true } },
            );
            throw new TokenExpiredError('Session expired');
        }

        throw new AuthenticationError('Invalid refresh token');
    }

    // create new refresh and access tokens
    const user: UserResponse | null = await User.findById(rotated.userId);
    if (!user) {
        await RefreshToken.updateMany(
            { family: rotated.family },
            { $set: { isRevoked: true } },
        );
        throw new AuthenticationError('User no longer exists');
    }

    const newRefreshToken = crypto.randomBytes(40).toString('hex');
    await RefreshToken.create({
        token: newRefreshToken,
        userId: user._id,
        family: rotated.family,
        sessionExpiresAt: rotated.sessionExpiresAt,
        isRevoked: false,
    });

    const accessToken = await signToken(user, await getPrivateKey());

    return { accessToken, refreshToken: newRefreshToken, user: extractUserFields(user) };
}

/**
 * Remove all refresh tokens of the family
 * 
 * @param token
 */
export const revokeRefreshToken = async (token: string) => {
    const storedToken = await RefreshToken.findOne({ token });
    if (storedToken) {
        await RefreshToken.deleteMany({ family: storedToken.family });
    }
};

/**
 * Remove all tokens of the user
 * 
 * @param userId
 */
export const revokeAllUserTokens = async (userId: string) => {
    await RefreshToken.deleteMany({ userId });
};