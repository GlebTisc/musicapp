import type { Response, NextFunction } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { isJoseError, isJwtExpiredError, isTokenPayload } from "../utils/typeguards";
import { jwtVerify } from 'jose';
import { getPublicKey } from 'src/utils/keys';
import User from '../models/User';
import { AuthenticationError, TokenExpiredError } from 'src/utils/errors';

export const authenticate = catchAsync(
    async (req, _res: Response, next: NextFunction) => {
        const accessToken = req.cookies?.accessToken;

        // check if bearer token exists
        if (!accessToken) {
            throw new AuthenticationError('You are not logged in!');
        }

        let payload;

        try {
            const key = await getPublicKey();
            let result = await jwtVerify(accessToken, key, { algorithms: ['RS256'] });
            payload = result.payload;
        } catch (error: unknown) {
            if (isJwtExpiredError(error)) {
                throw new TokenExpiredError('Access token expired');
            }

            if (isJoseError(error)) {
                throw new AuthenticationError('Invalid token');
            }

            throw error;
        }

        // check the type of decoded tocken
        if (!isTokenPayload(payload)) {
            throw new AuthenticationError('Invalid token payload');
        }

        const currentUser = await User.findById(payload.id);

        // if user's not found - throw an error
        if (!currentUser) {
            throw new AuthenticationError('User no longer exists');
        }

        req.user = {
            _id: currentUser._id.toString(),
            username: currentUser.username,
            email: currentUser.email,
            role: currentUser.role,
        };

        next();
    }
);