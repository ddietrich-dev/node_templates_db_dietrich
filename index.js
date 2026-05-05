import express from 'express';
import http from 'node:http';
import 'dotenv/config';
import cors from 'cors';
import pool from './db/pool.js';

const PORT = 3000;

// Simple logging middleware
const loggingMiddleware = (req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next(); // Hand over to next middleware or route
};

const app = express();

app.set('view engine', 'pug');

// Serve files from 'public' directly, without /public/ prefix
app.use(express.static('public'));

app.use(loggingMiddleware);

// Serve Bootstrap from node_modules
app.use('/css', express.static('./node_modules/bootstrap/dist/css'));
app.use('/js', express.static('./node_modules/bootstrap/dist/js'));

// get 'about'
app.get('/about', (req, res) => {
    res.render('/about', {
        title: 'über uns'
    })
});

// get 'users' from database
app.get('/users', async (req, res) => {
console.log('users was called');
let conn;
let users;
try {
    conn = await pool.getConnection();
    users = await conn.query('SELECT * FROM user');
    console.log(users);
} catch (error) {
    console.log(error);
    return res.render('users', {
        error_msg: error
    });
} finally {
    if (conn) conn.release();
    }
    res.render('users', {
        users: users
    });
});

// start server
app.listen(PORT, () => {
    console.log(`Server läuft auf Port ${PORT}`);
});