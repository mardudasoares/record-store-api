import * as genreModel from '../models/genre-model.js';
import { sendJson, sendError } from '../utils/http.js';

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

export async function list({ response }) {
    const genres = await genreModel.findAll();
    return sendJson(response, 200, genres);
}

export async function show({ response, params }) {
    const id = parseId(params.id);

    if (!id) {
        return sendError(response, 400, 'Id must be a positive integer');
    }

    const genre = await genreModel.findById(id);

    if (!genre) {
        return sendError(response, 404, 'Genre not found');
    }

    return sendJson(response, 200, genre);
}