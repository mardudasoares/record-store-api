const JSON_HEADER = { 'Content-Type': 'application/json; charset=utf-8' };

export function sendJson(response, status, data) {
    response.writeHead(status, JSON_HEADER);
    response.end(JSON.stringify(data));
}

export function sendError(response, status, message) {
    sendJson(response, status, { error: message });
}