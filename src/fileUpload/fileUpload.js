import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../utils/appError.js';
import fs from 'fs';
import path from 'path';


const fileUpload = (folderName) => {
    if (!folderName){
        throw new AppError('Folder name is required for file upload', 500);
    }
    const uploadPath = path.join('uploads', folderName);
    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }

    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, uploadPath)
        },
        filename: (req, file, cb) => {
            const ext = file.originalname.split('.').pop();
            cb(null, `${uuidv4()}.${ext}`);
        }
    })
    
    function fileFilter (req, file, cb) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true)
        } else {
            cb(new AppError('Invalid file type', 400), false)
        }
    }
    
    const upload = multer({ storage, fileFilter, limits: { fileSize: 1024 * 1024 * 5, fields:21 } }) 
    return upload;
}


export const uploadSingleFile = (fieldName, folderName) => fileUpload(folderName).single(fieldName);

export const uploadMixOfFiles = (arrayOfFields, folderName) => fileUpload(folderName).fields(arrayOfFields);