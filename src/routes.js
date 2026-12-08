import { listAlbums } from './data.js';

function sendJson(response, status, data) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(data));
}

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

    sendJson(response, 404, { error: 'Route not found' });
}
