import * as userModel from '../models/user-model.js';
import * as sessionModel from '../models/session-model.js';
import { validateRegistration, validateLogin } from '../validators/user-validator.js';
import { hashPassword, checkPassword } from '../utils/password.js';
import { createToken, hashToken, readBearerToken } from '../utils/token.js';
import { sendJson, sendError, sendNoContent, readJsonBody } from '../utils/http.js';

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

const SESSION_DAYS = 7;

export async function login({ request, response }) {
    const data = await readJsonBody(request);

    if (data === null) {
        return sendError(response, 400, 'Invalid JSON body');
    }

    const { error, value } = validateLogin(data);

    if (error) {
        return sendError(response, 400, error);
    }

    const credentials = await userModel.findCredentialsByEmail(value.email);
    const passwordMatches =
        credentials && (await checkPassword(value.password, credentials.passwordHash));


    if (!passwordMatches) {
        return sendError(response, 401, 'Invalid email or password');
    }

    const token = createToken();
    await sessionModel.create(credentials.user.id, hashToken(token), SESSION_DAYS);

    return sendJson(response, 200, { token, user: credentials.user });
}

export async function me({ response, user }) {
    return sendJson(response, 200, user);
}

export async function logout({ request, response }) {
    const token = readBearerToken(request);

    await sessionModel.remove(hashToken(token));

    return sendNoContent(response);
}