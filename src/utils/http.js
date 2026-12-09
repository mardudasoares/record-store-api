const JSON_HEADER = { 'Content-Type': 'application/json; charset=utf-8' };

export function sendJson(response, status, data) {
    response.writeHead(status, JSON_HEADER);
    response.end(JSON.stringify(data));
}

export function sendError(response, status, message) {
    sendJson(response, status, { error: message });
}

export function readBody(request) {
    return new Promise((resolve, reject) => {
        let body = '';
        request.on('data', (chunk) => { body += chunk; });
        request.on('end', () => resolve(body));
        request.on('error', reject);
    });
}

export async function readJsonBody(request) {
    const body = await readBody(request);

    try {
        return JSON.parse(body);
    } catch {
        return null;
    }
}

export function sendNoContent(response) {
    response.writeHead(204);
    response.end();
}