const UserAnime = require('../models/UserAnimeList')

exports.addAnime = async (req, res) => {
    try {
        const {animeId, title, poster, status} = req.body;
        const existing = await UserAnime.findOne({userId: req.user.id, animeId})
        if (existing) {
            return res.status(400).json({message: "Anime is Already Existed"})
        }

        const anime = new UserAnime({
            userId: req.user.id,
            animeId,
            title,
            poster,
            status,
        });

        await anime.save();
        res.status(200).json({message: "Anime added successfully", anime})
    }catch (e) {
        console.error(e);
        res.status(500).json({message: "Anime could not be added"})
    }
};

exports.updateAnime = async (req, res) => {
    try {
        const { status } = req.body;

        const updated = await UserAnime.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { status },
            { new: true }
        );

        if (!updated) return res.status(404).json({ message: "Anime not found" });
        res.json(updated);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Delete anime from dashboard
exports.deleteAnime = async (req, res) => {
    try {
        const deleted = await UserAnime.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id,
        });

        if (!deleted) return res.status(404).json({ message: "Anime not found" });

        res.json({ message: "Anime deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Get all anime for a user
exports.getUserAnime = async (req, res) => {
    try {
        const userAnime = await UserAnime.find({ userId: req.user.id });
        res.json(userAnime);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};