import * as albumModel from '../models/album-model.js';
import { sendJson, sendError, sendNoContent, readJsonBody } from '../utils/http.js';
import { validateAlbum } from '../validators/album-validator.js';


export async function list({ response, query }) {
    const albums = await albumModel.findAll({
        genreId: query.get('genre'),
    });

    return sendJson(response, 200, albums);
}

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

export async function show({ response, params }) {
    const id = parseId(params.id);

    if (!id) {
        return sendError(response, 400, 'Id must be a positive integer');
    }

    const album = await albumModel.findById(id);

    if (!album) {
        return sendError(response, 404, 'Album not found');
    }

    return sendJson(response, 200, album);
}

export async function create({ request, response }) {
    const data = await readJsonBody(request);

    if (data === null) {
        return sendError(response, 400, 'Invalid JSON body');
    }

    const { error, value } = validateAlbum(data);

    if (error) {
        return sendError(response, 400, error);
    }

    const album = await albumModel.create(value);

    response.setHeader('Location', `/albums/${album.id}`);
    return sendJson(response, 201, album);
}

export async function update({ request, response, params }) {
    const id = parseId(params.id);

    if (!id) {
        return sendError(response, 400, 'Id must be a positive integer');
    }

    const data = await readJsonBody(request);

    if (data === null) {
        return sendError(response, 400, 'Invalid JSON body');
    }

    const { error, value } = validateAlbum(data);

    if (error) {
        return sendError(response, 400, error);
    }

    const updated = await albumModel.update(id, value);

    if (!updated) {
        return sendError(response, 404, 'Album not found');
    }

    const album = await albumModel.findById(id);
    return sendJson(response, 200, album);
}

export async function remove({ response, params }) {
    const id = parseId(params.id);

    if (!id) {
        return sendError(response, 400, 'Id must be a positive integer');
    }

    const deleted = await albumModel.remove(id);

    if (!deleted) {
        return sendError(response, 404, 'Album not found');
    }

    return sendNoContent(response);
}