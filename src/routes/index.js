import { albumRoutes } from './album-routes.js';
import { genreRoutes } from './genre-routes.js';
import { sendError } from '../utils/http.js';
import { handleError } from '../utils/handle-error.js';
import { authRoutes } from './auth-routes.js';

const routes = [...albumRoutes, ...genreRoutes, ...authRoutes];

function matchPath(pattern, path) {
    const patternParts = pattern.split('/').filter(Boolean);
    const pathParts = path.split('/').filter(Boolean);

    if (patternParts.length !== pathParts.length) {
        return null;
    }

    const params = {};

    for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(':')) {
            params[patternParts[i].slice(1)] = pathParts[i];
        } else if (patternParts[i] !== pathParts[i]) {
            return null;
        }
    }

    return params;
}

export async function router(request, response) {
    const url = new URL(request.url, `http://${request.headers.host}`);

    const allowedMethods = [];

    try {
        for (const route of routes) {
            const params = matchPath(route.path, url.pathname);

            if (!params) {
                continue;
            }

            if (route.method !== request.method) {
                allowedMethods.push(route.method);
                continue;
            }

            return await route.handler({ request, response, params, query: url.searchParams });
        }

        if (allowedMethods.length > 0) {
            response.setHeader('Allow', allowedMethods.join(', '));
            return sendError(response, 405, 'Method not allowed');
        }

        return sendError(response, 404, 'Route not found');
    } catch (error) {
        return handleError(response, error);
    }
}