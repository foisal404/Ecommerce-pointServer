import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';

export const serveImage = async (req: Request, res: Response) => {
    try {
        const imageName = req.params.imageName;
        const imagePath = path.join(__dirname, '../uploads', imageName);

        // Check if file exists
        if (!fs.existsSync(imagePath)) {
            return res.status(404).json({
                success: false,
                message: 'Image not found'
            });
        }

        // Set proper content type
        res.setHeader('Content-Type', 'image/jpeg');
        
        // Stream the file
        const stream = fs.createReadStream(imagePath);
        stream.pipe(res);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error serving image'
        });
    }
};