import * as albumModel from '../models/album-model.js';
import { sendJson } from '../utils/http.js';

export async function list({ response, query }) {
    const albums = await albumModel.findAll({
        genreId: query.get('genre'),
    });

    return sendJson(response, 200, albums);
}