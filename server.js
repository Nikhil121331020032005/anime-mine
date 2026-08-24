const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const app = express();
const connectDB = require("./config/db");
const authRoutes = require('./routes/auth')
const animeRoutes = require('./routes/animeRoutes')
require('dotenv').config();


//corsOptions
const corsOptions = {
    origin: process.env.CLIENT_URL,
    credentials:true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders:['Authorization', 'Content-Type']
}

//PORT
const PORT = 3000

//MIDDLEWARE
app.use(cors(corsOptions));
app.use(express.json())
app.use(cookieParser())

//DB CONNECTION
connectDB();

app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
})

//Routes
app.get('/', (req, res) => {
    res.send('Welcome');
})
app.use('/api/auth',authRoutes);
app.use('/api/anime',animeRoutes);
