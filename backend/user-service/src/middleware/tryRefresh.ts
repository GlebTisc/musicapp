import crypto from 'crypto';
import { type Request, type Response, type NextFunction } from 'express';
import RefreshToken from '../models/RefreshToken';
import User from '../models/User';
import { setAccessTokenCookie, setRefreshTokenCookie, signToken } from '../utils/cookies';
import { getPrivateKey, getPublicKey } from 'src/utils/keys';
import { jwtVerify } from 'jose';
import { isJwtExpiredError } from 'src/utils/typeguards';
import { UserResponse } from 'src/services/authService';

const GRACE_MS = 10_000;

function clearCookies(request: Request, response: Response): void {
    response.clearCookie('accessToken');
    response.clearCookie('refreshToken');
    delete request.cookies.accessToken;
    delete request.cookies.refreshToken;
};

/**
 * An attempt to refresh JWT access token
 * 
 * @param req 
 * @param res 
 * @param next 
 * @returns 
 */
export const tryRefresh = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const accessToken = req.cookies?.accessToken;
    if (!accessToken) return next();

    try {
        const key = await getPublicKey();
        await jwtVerify(accessToken, key, { algorithms: ['RS256'] });
        return next();
    } catch (error: unknown) {
        if (!isJwtExpiredError(error)) return next();
    }

    // access token is expired, check refresh token
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) return next();

    try {
        const storedRefresh = await RefreshToken.findOne({ token: refreshToken });

        if (!storedRefresh) {
            clearCookies(req, res);
            return next();
        }

        // token is compromised
        if (storedRefresh.isRevoked) {
            const revokedAt = storedRefresh.revokedAt?.getTime?.() ?? 0;
            const isRace = revokedAt > 0 && Date.now() - revokedAt < GRACE_MS;

            if (isRace) {
                // search for the fresh refresh token
                const fresh = await RefreshToken.findOne({
                    family: storedRefresh.family,
                    isRevoked: false,
                    sessionExpiresAt: { $gt: new Date() },
                });

                if (fresh) {
                    const user: UserResponse | null = await User.findById(fresh.userId);

                    if (user) {
                        const newAccess = await signToken(user, await getPrivateKey());

                        setAccessTokenCookie(res, newAccess);
                        setRefreshTokenCookie(res, fresh.token);
                        req.cookies.accessToken = newAccess;
                        return next();
                    }
                }
            }

            await RefreshToken.updateMany(
                { family: storedRefresh.family },
                { $set: { isRevoked: true } },
            );
            clearCookies(req, res);
            return next();
        }

        // check if session is expired
        if (storedRefresh.sessionExpiresAt < new Date()) {
            await RefreshToken.updateMany(
                { family: storedRefresh.family },
                { $set: { isRevoked: true } }
            );
            clearCookies(req, res);
            return next();
        }

        const user: UserResponse | null = await User.findById(storedRefresh.userId);
        if (!user) {
            clearCookies(req, res);
            return next();
        }

        // rotate the token
        storedRefresh.isRevoked = true;
        storedRefresh.revokedAt = new Date();
        await storedRefresh.save();

        const newRefreshToken = crypto.randomBytes(40).toString('hex');

        // save new refresh token with the old family
        await RefreshToken.create({
            token: newRefreshToken,
            userId: user._id,
            family: storedRefresh.family,
            sessionExpiresAt: storedRefresh.sessionExpiresAt,
            isRevoked: false,
        });

        setRefreshTokenCookie(res, newRefreshToken);

        const key = await getPrivateKey();
        // generate new access token
        const newAccessToken = await signToken(user, key);

        // update cookie for the access token
        setAccessTokenCookie(res, newAccessToken);
        req.cookies.accessToken = newAccessToken;

        next();
    } catch {
        next();
    }
};