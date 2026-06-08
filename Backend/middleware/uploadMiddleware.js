import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { Client, Visit } from '../models/index.js';

// Ensure upload directory exists
const uploadsDir = path.join(__dirname, '../uploads/visits');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      if (req.uploadFolderName) {
        const targetDir = path.join(uploadsDir, req.uploadFolderName);
        return cb(null, targetDir);
      }

      let folderName = '';
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}-${String(now.getSeconds()).padStart(2, '0')}`;

      if (req.method === 'PUT' && req.params.id) {
        const visit = await Visit.findByPk(req.params.id, {
          include: [{ model: Client, as: 'client' }]
        });
        if (visit) {
          const photos = visit.photoUrls || [];
          if (photos.length > 0) {
            const firstPhoto = photos[0];
            const match = firstPhoto.match(/\/uploads\/visits\/([^\/]+)\//);
            if (match && match[1]) {
              folderName = match[1];
            }
          }
          if (!folderName) {
            const clientName = visit.client ? visit.client.name : 'Unknown';
            const cleanClientName = clientName.replace(/[^a-zA-Z0-9]/g, '_');
            const visitDate = visit.date || visit.createdAt.toISOString().split('T')[0];
            folderName = `visit_${cleanClientName}_${visitDate}_${timeStr}`;
          }
        }
      }

      if (!folderName) {
        let clientName = 'Unknown';
        let clientId = req.body.clientId;

        if (clientId) {
          const client = await Client.findByPk(clientId);
          if (client) {
            clientName = client.name;
          }
        }

        const cleanClientName = clientName.replace(/[^a-zA-Z0-9]/g, '_');
        const visitDate = req.body.date || now.toISOString().split('T')[0];
        folderName = `visit_${cleanClientName}_${visitDate}_${timeStr}`;
      }

      req.uploadFolderName = folderName;

      const targetDir = path.join(uploadsDir, folderName);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      cb(null, targetDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `visit-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Seules les images sont autorisées (jpg, png, gif, webp)'));
  }
};

export const uploadVisitPhoto = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB max
});

// Profile Pictures Upload Config
const profileUploadsDir = path.join(__dirname, '../uploads/profiles');
if (!fs.existsSync(profileUploadsDir)) {
  fs.mkdirSync(profileUploadsDir, { recursive: true });
}

const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, profileUploadsDir);
  },
  filename: (req, file, cb) => {
    const userId = req.user ? req.user.id : 'unknown';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `profile-${userId}-${uniqueSuffix}${ext}`);
  }
});

export const uploadProfilePhoto = multer({
  storage: profileStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB max
});
