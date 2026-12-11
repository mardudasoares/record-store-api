import * as authController from '../controllers/auth-controller.js';

export const authRoutes = [
    { method: 'POST', path: '/auth/register', handler: authController.register },
    { method: 'POST', path: '/auth/login', handler: authController.login },
];