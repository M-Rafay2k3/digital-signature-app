const {sql, getPool} = require('../config/database');

const saveSignatures = async (req, res) => {
    console.log('\n========================================');
    console.log('AVE SIGNATURE REQUEST RECEIVED');
    console.log('========================================');

    try {
        console.log('📦 Request Body:', JSON.stringify(req.body, null, 2));
        console.log('👤 User from Token:', req.user);

        const {signatureData, signatureName} = req.body;
        const userId = req.user.userId;

        console.log(' Extracted Values:');
        console.log('- userId:', userId);
        console.log('- signatureName:', signatureName);
        console.log('- signatureData length:', signatureData?.length || 0);
        console.log('- signatureData exists?', !!signatureData);

        if (!signatureData) {
            return res.status(400).json({message: 'Signature data is required'});
        }
        const pool = getPool();
        const request = pool.request()
            .input('userId', sql.Int, userId)
            .input('signatureName', sql.NVarChar, signatureName || null)
            .input('signatureData', sql.NVarChar, signatureData);

        const result = await request.query`
            INSERT INTO dbo.signatures(user_id, signature_name, signature_data)
            VALUES (@userId, @signatureName, @signatureData);
            SELECT SCOPE_IDENTITY() AS id
        `;
        const signatureId = result.recordset[0]?.id;
        res.status(201).json({
            message: 'Signature saved successfully',
            signatureId
        });
    }
    catch (error) {
        res.status(500).json({
            message: 'Internal Server Error',
            error: error.message
        });
    }
}
const getSignatures = async (req, res) => {
    try {
        console.log('req user',req.user)
        const userId = req.user.userId;
        console.log('userId',userId)
        const pool = getPool();

        const result = await pool.request()
            .input('userId',sql.Int,userId)
            .query('SELECT * FROM dbo.signatures WHERE user_id = @userId');
        res.status(200).json({
            message: 'Signatures fetched successfully',
            signatures: result.recordset
        })
    }catch (error) {
        console.log('Get Signature Error', error);
        res.status(500).json({message: 'Internal Server Error'});
    }
    }
    const deleteSignature = async (req,res) => {
    try{
        const {id} = req.params;
        const userId = req.user.userId;
        const pool = getPool();

        //checking if the user signature exist or not
        const checkresult = await pool.request()
            .input('id',sql.Int,id)
            .input('userId',sql.Int,userId)
            .query('SELECT * FROM dbo.signatures WHERE id = @id AND user_id = @userId');
        if(checkresult.recordset.length === 0){
            return res.status(404).json({message: 'Signature not found'});
        }
        //Deleting Signature
        await pool.request()
            .input('id',sql.Int,id)
            .input('userId',sql.Int,userId)
            .query('DELETE FROM dbo.signatures WHERE id = @id AND user_id = @userId');
        res.status(200).json({message: 'Signature deleted successfully'});
    }catch (error) {
        console.log('Delete Signature Error', error);
        res.status(500).json({message: 'Internal Server Error'});
    }
    }
module.exports = {saveSignatures,getSignatures,deleteSignature};