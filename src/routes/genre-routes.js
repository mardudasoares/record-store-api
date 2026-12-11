import * as genreController from '../controllers/genre-controller.js';

export const genreRoutes = [
    { method: 'GET', path: '/genres', handler: genreController.list },
    { method: 'GET', path: '/genres/:id', handler: genreController.show },
    { method: 'POST', path: '/genres', handler: genreController.create, access: 'admin' },
    { method: 'PUT', path: '/genres/:id', handler: genreController.update, access: 'admin' },
    { method: 'DELETE', path: '/genres/:id', handler: genreController.remove, access: 'admin' },
];