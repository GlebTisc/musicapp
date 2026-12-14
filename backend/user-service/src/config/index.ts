import dotenv from 'dotenv';
import ms, { type StringValue } from 'ms';

dotenv.config();

const jwtAccessExpiresIn = process.env.JWT_ACCESS_EXPIRE || '15m';
const jwtRefreshExpiresIn = process.env.JWT_REFRESH_EXPIRE || '7d';

const jwtAccessMaxAgeMs = ms(jwtAccessExpiresIn as StringValue);
const jwtRefreshMaxAgeMs = ms(jwtRefreshExpiresIn as StringValue);

if (Number.isNaN(jwtAccessMaxAgeMs)) {
    throw new Error(`Invalid JWT_ACCESS_EXPIRE: "${process.env.JWT_ACCESS_EXPIRE}"`);
}

if (Number.isNaN(jwtRefreshMaxAgeMs)) {
    throw new Error(`Invalid JWT_REFRESH_EXPIRE: "${process.env.JWT_REFRESH_EXPIRE}"`);
}

export default {
    port: parseInt(process.env.PORT || '3000'),

    // configuration for mongoDb connection
    mongo: {
        uri: process.env.MONGO_URI || 'mongodb://root:root@mongodb:27017/users_db?authSource=admin'
    },

    // JWT token expiration configuration
    jwt: {
        accessExpiresIn: jwtAccessExpiresIn,
        refreshExpiresIn: jwtRefreshExpiresIn
    },

    // CORS
    cors: {
        allowedOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:5173']
    },

    // cookies configuration
    cookies: {
        accessMaxAge: jwtAccessMaxAgeMs + 30 * 1000, // 5 min 30 sec
        refreshMaxAge: jwtRefreshMaxAgeMs,
        // refresh token time to live (refresh token age + 1 day), after its expitation it will be removed from db
        refreshTokenTTL: jwtRefreshMaxAgeMs + ms('1d')
    }
}