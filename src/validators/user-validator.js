export function validateRegistration(data) {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return { error: 'Body must be a JSON object' };
    }

    const name = typeof data.name === 'string' ? data.name.trim() : '';

    if (!name) {
        return { error: 'Field name is required' };
    }

    if (name.length > 100) {
        return { error: 'Field name must have at most 100 characters' };
    }

    const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';

    if (!email) {
        return { error: 'Field email is required' };
    }

    if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { error: 'Field email must be a valid email' };
    }

    if (typeof data.password !== 'string' || data.password.length < 8) {
        return { error: 'Field password must have at least 8 characters' };
    }

    if (data.password.length > 72) {
        return { error: 'Field password must have at most 72 characters' };
    }

    return { value: { name, email, password: data.password } };
}

export function validateLogin(data) {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return { error: 'Body must be a JSON object' };
    }

    const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';

    if (!email) {
        return { error: 'Field email is required' };
    }

    if (typeof data.password !== 'string' || !data.password) {
        return { error: 'Field password is required' };
    }

    return { value: { email, password: data.password } };
}