import { listAlbums } from './data.js';
import { sendJson, sendError } from './utils/http.js';

export async function route(request, response) {
    const url = new URL(request.url, `http://${request.headers.host}`);
    const path = url.pathname;
    const method = request.method;

    if (method === 'GET' && path === '/albums') {
        const albums = await listAlbums({
            genreId: url.searchParams.get('genre'),
        });
        sendJson(response, 200, albums);
        return;
    }

    sendError(response, 404, 'Route not found');
}