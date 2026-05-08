const express = require('express');
const router = express.Router();
const multer = require('multer');
const { PutObjectCommand } = require('@aws-sdk/client-s3');
const s3Client = require('../config/s3');
const db = require('../config/db');

const upload = multer({ storage: multer.memoryStorage() });

router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT r.id, r.nama_rute, r.deskripsi, r.foto_kendaraan_url, s.waktu_berangkat, s.waktu_tiba 
            FROM routes r 
            LEFT JOIN schedules s ON r.id = s.route_id 
            ORDER BY r.id DESC`;
        const [rows] = await db.query(query);
        res.render('index', { routes: rows });
    } catch (error) {
        res.status(500).send("DB Error: " + error.message);
    }
});

router.get('/admin', (req, res) => res.render('admin'));

router.post('/admin/add-route', upload.single('foto_kendaraan'), async (req, res) => {
    const { nama_rute, deskripsi, waktu_berangkat, waktu_tiba } = req.body;
    if (!req.file) return res.status(400).send('Foto wajib ada!');

    try {
        const fileName = `jalur-${Date.now()}-${req.file.originalname}`;
        await s3Client.send(new PutObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: fileName,
            Body: req.file.buffer,
            ContentType: req.file.mimetype
        }));

        const cloudFrontUrl = `${process.env.CLOUDFRONT_URL}/${fileName}`;
        const [routeResult] = await db.query(
            'INSERT INTO routes (nama_rute, deskripsi, foto_kendaraan_url) VALUES (?, ?, ?)',
            [nama_rute, deskripsi, cloudFrontUrl]
        );
        
        await db.query(
            'INSERT INTO schedules (route_id, waktu_berangkat, waktu_tiba) VALUES (?, ?, ?)',
            [routeResult.insertId, waktu_berangkat, waktu_tiba]
        );

        res.redirect('/');
    } catch (error) {
        res.status(500).send("Upload/DB Error: " + error.message);
    }
});

module.exports = router;