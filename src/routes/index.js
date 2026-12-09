import { albumRoutes } from './album-routes.js';
import { genreRoutes } from './genre-routes.js';
import { sendError } from '../utils/http.js';
import { handleError } from '../utils/handle-error.js';

const routes = [...albumRoutes, ...genreRoutes];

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

    try {
        for (const route of routes) {
            if (route.method !== request.method) {
                continue;
            }

            const params = matchPath(route.path, url.pathname);

            if (params) {
                return await route.handler({ request, response, params, query: url.searchParams });
            }
        }

        return sendError(response, 404, 'Route not found');
    } catch (error) {
        return handleError(response, error);
    }
}