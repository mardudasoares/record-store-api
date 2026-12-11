import * as userModel from '../models/user-model.js';
import { validateRegistration } from '../validators/user-validator.js';
import { hashPassword } from '../utils/password.js';
import { sendJson, sendError, readJsonBody } from '../utils/http.js';

export async function register({ request, response }) {
    const data = await readJsonBody(request);

    if (data === null) {
        return sendError(response, 400, 'Invalid JSON body');
    }

    const { error, value } = validateRegistration(data);

    if (error) {
        return sendError(response, 400, error);
    }

    const passwordHash = await hashPassword(value.password);

    try {
        const user = await userModel.create({
            name: value.name,
            email: value.email,
            passwordHash,
        });

        response.setHeader('Location', `/auth/me`);
        return sendJson(response, 201, user);
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return sendError(response, 409, 'Email is already registered');
        }

        throw error;
    }
}