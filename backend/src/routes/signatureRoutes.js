const express = require('express');
const router = express.Router();
const {getSignatures,saveSignatures, deleteSignature} = require('../controllers/signatureController');
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.get('/', getSignatures);
router.post('/', saveSignatures);
router.delete('/:id', deleteSignature);


module.exports = router;