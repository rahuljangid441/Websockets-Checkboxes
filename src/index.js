import express from 'express';
import path from 'node:path';

function createExpressServer(){
    const app = express();
    app.use(express.static(path.resolve('./public')));

    return app;
}

export default createExpressServer;

