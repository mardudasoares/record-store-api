
export function validateGenre(data) {
    
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return { error: 'Body must be a JSON object' };
    }

    
    const name = typeof data.name === 'string' ? data.name.trim() : '';

    if (!name) {
        return { error: 'Field name is required' };
    }

    
    if (name.length > 50) {
        return { error: 'Field name must have at most 50 characters' };
    }

    return { value: { name } };
}