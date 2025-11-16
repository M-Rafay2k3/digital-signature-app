const express = require('express');
const cors = require('cors');
const {connectDB} = require('./config/database');
require('dotenv').config();
const authRoutes = require('./routes/authRoutes');
const signatureRoutes = require('./routes/signatureRoutes');

const app = express();

//Middleware
app.use(cors());
app.use(express.json({limit: '10mb'}));
app.use(express.urlencoded({limit: '10mb', extended: true}));

//Auth Routes
app.use('/api/auth', authRoutes)
app.use('/api/signatures',signatureRoutes)

//Test route
app.get('/', (req, res) => {
    res.json({message: 'The Server is running'});
})
//Start Server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try{
        await connectDB();
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch(error){
        console.log('Server Error',error);
        process.exit(1);
    }
};
startServer();