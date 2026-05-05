import express from 'express';
import http from 'node:http';
import 'dotenv/config';
import cors from 'cors';

const PORT = 3000;
const app = express();
 
app.set('view engine', 'pug');
app.set('views', './views');

// Serve files from 'public' directly, without /public/ prefix
app.use(express.static('public'));

// Serve Bootstrap from node_modules
app.use('/css', express.static('./node_modules/bootstrap/dist/css'));
app.use('/js', express.static('./node_modules/bootstrap/dist/js'));



app.get('/', (req, res) => {
 
    // get user from database
    const user = { name: 'Max Mustermann', id: 1, logged_in: false };
    const fruits = ['Apfel', 'Banane', 'Orange', 'Birne'];
 
    res.render('index', {
        title: 'Hallo PUG!',
        user: user,
        fruits: fruits
    });
});
 
// start server
app.listen(PORT, () => {
    console.log(`Server läuft auf Port ${PORT}`);
});