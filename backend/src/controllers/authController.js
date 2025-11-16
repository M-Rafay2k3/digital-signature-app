const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {sql, getPool} = require('../config/database');

const register = async (req, res) => {
    try{
        const {name, email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({message: 'Email and password are required'});
        }
        const pool = getPool();

        //Check if User is still Available
        const checkUser = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT * FROM users WHERE email = @email');
        if (checkUser.recordset.length>0){
            return res.status(400).json({message: 'User already exists'});
        }
        // Hash The Password
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);

        // Create a New User
        const result = await pool.request()
            .input('email',sql.NVarChar,email)
            .input('password_hash',sql.NVarChar,password_hash)
            .input('name',sql.NVarChar, name||null)
            .query('INSERT INTO dbo.users (email, password_hash, name) VALUES (@email, @password_hash, @name); SELECT SCOPE_IDENTITY() AS id');

        // GET THE AUTO GENERATED ID
        const userId = result.recordset[0].id;

        // GENERATE JWT TOKEN
        const token = jwt.sign(
            {userId},
            process.env.JWT_SECRET,
            {expiresIn: '7d'}
        );
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: { id: userId, name, email}
        })
    } catch(error){
        console.log('Register Error',error);
        res.status(500).json({message: 'Internal Server Error'});
    }
};
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const pool = getPool();

        const result = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT * FROM dbo.users WHERE email = @email');

        if (result.recordset.length === 0) {
            return res.status(401).json({ message: 'Invalid Credentials' });
        }

        const user = result.recordset[0];
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid Credentials' });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        console.log('Generated Token For User:',{userId: user.id, email: user.email});

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });

    } catch (error) {
        console.log('Login Error', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {register, login};