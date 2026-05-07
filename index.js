import express from 'express';
import * as mariadb from 'mariadb';
import 'dotenv/config';
import bcrypt from 'bcryptjs';

// const express = require('express');
const app = express();

// 1. Settings and configuration
app.set('view engine', 'pug');

// 2. Middleware
// parsing application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));
// parse JSON request bodies/application/json
app.use(express.json());
// Serve files from 'public' directly, without /public/ prefix
app.use(express.static('public'));

// Login
const loggingMiddleware = (req, res, next) => {     // declare variable for logging middleware
  console.log(`${req.method} ${req.url}`);          // BEFORE using it!!!
  next(); // Hand over to next middleware or route
};
app.use(loggingMiddleware);                         // use it

// Serve Bootstrap from node_modules
app.use('/css', express.static('./node_modules/bootstrap/dist/css'));
app.use('/js', express.static('./node_modules/bootstrap/dist/js'));

// 3. Database connecting pool
const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,            // a little more connection limmit for testing
    bigIntAsNumber: true,
    insertIdAsNumber: true,
    idleTimeout: 30000              // close unused connections after 30 seconds
});                                 // 'idle' german: 'ruhend', 'untätig', 'leerlaufend'
let conn = pool.getConnection();
console.log(conn);


// 4. Routes
// GET: startsite/about
app.get(`/about`, async (req, res) => {
    res.render(`about`, {
        title: 'über uns'
    })
});

// GET: login site
app.get(`/login`, (req, res) => {
    res.render(`login`, {
title: 'Benutzer einloggen',
error: null
    });
});

// POST login process
app.post(`/login`, async (req, res) => {
    const { email, password } = req.body;
    let conn;
    try {
        conn = await pool.getConnection();
        
        // a) search user in database
        const rows = await conn.query('SELECT * FROM user WHERE email = ?', [email]);
        const user = rows[0];

        if (!user) {
            throw new Error('Benutzer nicht gefunden oder Passwort falsch.');
        }

        // b) compare password with bcryptjs
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            throw new Error('Benutzer nicht gefunden oder Passwort falsch.');
        }

        // c) success forward to dashboard or users
        res.redirect(`/users`);

    } catch (error) {
        console.log(error);
        return res.render(`login`, {
            title: 'Benutzer einloggen',
            error_msg: error.message
        });
        // ---------------------------
    } finally {
        if (conn) conn.release();
    }
});

// GET: registry formular
app.get(`/register`, (req, res) => {
    res.render(`register`, {
        error: null                 // create empty error field, if not exists
    })
});

// POST: registry process
app.post(`/register`, async(req, res) => {
    const { username, name, email, password } = req.body;
    const password_hash = await bcrypt.hash(password, 12);
    console.log("New hash generated:", password_hash);

    let conn;
    let error_message;
    try {
        conn = await pool.getConnection();      // "borrow" connection from connection pool for doing sql query
        await conn.query(
            'INSERT INTO user (username, name, email, password_hash) VALUES (?,?,?,?)',
            [username, name, email, password_hash]);
        } catch (error) {
            console.log(error);
            error_message = error.message;
        } finally {
            if (conn) conn.release();       // give connection back to connection pool
        }

        if (error_message) {
            return res.render('register', {
                title: 'Benutzer:in registrieren',
                error_msg: error_message});
            }
            res.redirect(`/users`);     // change direction and take route to this one
        });

// GET: show site change password
app.get(`/change_password`, (req, res) => {
    console.log('change_password was called');
    res.render(`change_password`, {
        title: 'Passwort ändern',
        headline: 'Ändern sie ihr Passwort'
    });
});

// POST: password changing process
app.post(`/change_password`, async (req, res) => {
    // read data from formular
    const { email, password } = req.body;
    console.log(req.body);
    const password_hashed = await bcrypt.hash(password, 12);    // variable for secure password hashing
    console.log(password_hashed);

    let conn;

    // save data in db
    try {



// GET: list all users from database
app.get(`/users`, async (req, res) => {
console.log('users was called');
let conn;
let users;
try {
    conn = await pool.getConnection();
    users = await conn.query('SELECT * FROM user');
    // console.log(users);
} catch (error) {
    console.log(error);
    return res.render(`users`,
        {
        error_msg: error
    });
} finally {
    if (conn) conn.release();
    }
    res.render(`users`, {
        users: users
    });
});

// 5. Start server
app.listen(process.env.PORT || 3000, () => {
    console.log(`Server läuft auf Port ${process.env.PORT || 3000}`);
});
