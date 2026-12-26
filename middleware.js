import { next } from '@vercel/functions';
import { createHash, timingSafeEqual } from 'node:crypto';

export default function middleware(request) {

    const password = process.env.ROSE_ACCESS_PASSWORD;

    if (!password) {
        return new Response('Access unavailable', {
            status: 503
        });
    }

    const authorization =
        request.headers.get('authorization') || '';

    const expected = 'Basic ' +
        Buffer.from(`perfectchurch:${password}`).toString('base64');

    const receivedHash = createHash('sha256')
        .update(authorization)
        .digest();

    const expectedHash = createHash('sha256')
        .update(expected)
        .digest();

    if (!timingSafeEqual(receivedHash, expectedHash)) {

        return new Response('Password required', {
            status: 401,
            headers: {
                'WWW-Authenticate': 'Basic realm="Rose Bible"',
                'Cache-Control': 'no-store'
            }
        });

    }

    return next({
        headers: {
            'Cache-Control': 'private, no-store'
        }
    });

}