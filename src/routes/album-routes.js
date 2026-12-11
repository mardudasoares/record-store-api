import * as albumController from '../controllers/album-controller.js';

export const albumRoutes = [
    { method: 'GET', path: '/albums', handler: albumController.list },
    { method: 'GET', path: '/albums/:id', handler: albumController.show },
    { method: 'POST', path: '/albums', handler: albumController.create },
    { method: 'PUT', path: '/albums/:id', handler: albumController.update },
    { method: 'DELETE', path: '/albums/:id', handler: albumController.remove },
    
];