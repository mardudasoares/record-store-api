import * as authController from '../controllers/auth-controller.js';

export const authRoutes = [
    { method: 'POST', path: '/auth/register', handler: authController.register },
    { method: 'POST', path: '/auth/login', handler: authController.login },
    { method: 'GET', path: '/auth/me', handler: authController.me, access: 'authenticated' },
    { method: 'POST', path: '/auth/logout', handler: authController.logout, access: 'authenticated' },
];