import * as genreModel from '../models/genre-model.js';
import { sendJson, sendError, sendNoContent, readJsonBody } from '../utils/http.js';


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

export async function create({ request, response }) {
    const data = await readJsonBody(request);

    if (data === null) {
        return sendError(response, 400, 'Invalid JSON body');
    }

    if (typeof data.name !== 'string' || !data.name.trim()) {
        return sendError(response, 400, 'Field name is required');
    }

    const genre = await genreModel.create({ name: data.name.trim() });

    response.setHeader('Location', `/genres/${genre.id}`);
    return sendJson(response, 201, genre);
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


    if (typeof data.name !== 'string' || !data.name.trim()) {
        return sendError(response, 400, 'Field name is required');
    }

    const updated = await genreModel.update(id, { name: data.name.trim() });

    if (!updated) {
        return sendError(response, 404, 'Genre not found');
    }

    const genre = await genreModel.findById(id);
    return sendJson(response, 200, genre);
}

export async function remove({ response, params }) {
    const id = parseId(params.id);

    if (!id) {
        return sendError(response, 400, 'Id must be a positive integer');
    }

    const deleted = await genreModel.remove(id);

    if (!deleted) {
        return sendError(response, 404, 'Genre not found');
    }

    return sendNoContent(response);
}