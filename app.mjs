/**
 * Module dependencies.
 */

import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xssClean from 'xss-clean';
import hpp from 'hpp';
import errorhandler from 'errorhandler';
import mongoose from 'mongoose';

import { debug } from 'console';

import pets from './controllers/test_pets.mjs';
import users from './controllers/test_users.mjs';

/**
 * Create an instance of Express
 */

const app = express();

/**
 * Use Helmet to help secure Express apps with various HTTP headers
 */

app.use(helmet());

/**
 * Enable CORS with various options
 */
app.use(cors());

/** 
 * Rate limiting middleware
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use(limiter);

/** 
 * DATA SANITIZATION AGAINST NoSQL QUERY INJECTION
 */
app.use(mongoSanitize());

/** 
 * DATA SANITIZATION AGAINST XSS
 */
app.use(xssClean());

/** 
 * PREVENTE PARMETER POLLUTION
 */
app.use(hpp()); //whitelist : ['queries']

/** 
 * Default setting from express.js generator
 */

app.use(logger('dev'));
app.use(express.json({limit : '4mb'}));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(process.cwd(), 'public')));

/**
 * Routes
 */

const isArrayOfFunctions = (e) => {
    return Array.isArray(e) && e.reduce((total, currentVal)=>{return typeof currentVal === 'function' && total}, true)
}
app.map = function(element, route){
    route = route || '';
    for (var key in element) {
        // method : function OR method : [middleware, ..., function]
        if(typeof element[key] === 'function' || isArrayOfFunctions(element[key]) ){
            app[key](route, element[key]);
            continue;
        }; 
        // '/path' : { ... }
        if (typeof element[key] === 'object' && element !== null) {
            app.map(element[key], route + key);
            continue;
        }
    }
  };

app.map({
    '/users': {
        get: [function(request, response, next){next()}, users.list],
        delete: users.delete,
        '/:uid': {
            get: users.get,
            '/pets': {
                get: pets.list,
                '/:pid': {
                    delete: pets.delete
                }
            }
        }
    }
});

app.all('*', (request, response, next) => {
    response.status(404).json({message : `Page not found : ${request.originalUrl}.`, status : 'error'})    
}); 

/**
 * Error handler 
 */

if (process.env.NODE_ENV === 'development') {
    // only use in development
    app.use(errorhandler(
/*         {
            log : (err, str, req)=>{ 
                debug({
                    ulr :       req.url, 
                    method :    req.method,
                    status :    err.status, 
                    error :     err, 
                    message :   err.message, 
                    stack :     err.stack
                })
            }
        } */
    ))
  }

/**
 * Connect with database 
 */ 
async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_CONNECT);
        console.log('Connected to the database');
    } catch (error) {
        console.error('An error occurred while connecting to the database:', error);
    }
}

connectDB();

/**
 * Module 
 */

export default app;
