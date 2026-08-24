const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const animeController = require('../controllers/animeController')


router.post('/add', authMiddleware, animeController.addAnime);
router.get('/my-list', authMiddleware, animeController.getUserAnime);
router.put('/:id', authMiddleware, animeController.updateAnime);
router.delete('/:id', authMiddleware, animeController.deleteAnime);

module.exports = router;