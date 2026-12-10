
export function validateAlbum(data) {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return { error: 'Body must be a JSON object' };
    }


    const title = typeof data.title === 'string' ? data.title.trim() : '';

    if (!title) {
        return { error: 'Field title is required' };
    }

    if (title.length > 100) {
        return { error: 'Field title must have at most 100 characters' };
    }


    const artist = typeof data.artist === 'string' ? data.artist.trim() : '';

    if (!artist) {
        return { error: 'Field artist is required' };
    }

    if (artist.length > 100) {
        return { error: 'Field artist must have at most 100 characters' };
    }


    if (!Number.isInteger(data.releaseYear) || data.releaseYear < 1900 || data.releaseYear > 2100) {
        return { error: 'Field releaseYear must be an integer between 1900 and 2100' };
    }


    if (typeof data.price !== 'number' || !Number.isFinite(data.price) || data.price <= 0) {
        return { error: 'Field price must be a positive number' };
    }


    let stock = 0;

    if (data.stock !== undefined) {
        if (!Number.isInteger(data.stock) || data.stock < 0) {
            return { error: 'Field stock must be an integer greater than or equal to 0' };
        }

        stock = data.stock;
    }


    if (!Number.isInteger(data.genreId) || data.genreId <= 0) {
        return { error: 'Field genreId must be a positive integer' };
    }


    return {
        value: {
            title,
            artist,
            releaseYear: data.releaseYear,
            price: data.price,
            stock,
            genreId: data.genreId,
        },
    };
}