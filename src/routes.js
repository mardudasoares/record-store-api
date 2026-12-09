import * as albumController from './controllers/album-controller.js';
import { sendError } from './utils/http.js';

export async function route(request, response) {
    const url = new URL(request.url, `http://${request.headers.host}`);
    const path = url.pathname;
    const method = request.method;

    if (method === 'GET' && path === '/albums') {
        return albumController.list({ response, query: url.searchParams });
    }

    return sendError(response, 404, 'Route not found');
}