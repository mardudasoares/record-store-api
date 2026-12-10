import * as albumModel from '../models/album-model.js';
import { sendJson, sendError } from '../utils/http.js';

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