import nodemailer from 'nodemailer';
import { emailHtml } from './emailHtml.js';
import jwt from 'jsonwebtoken';
import { catchError } from '../middleware/catchError.js';


export const sendEmails = async (user) => {
    let transporter = nodemailer.createTransport({

        service: 'gmail',
        auth: {
            user:  process.env.EMAIL_USER || 'omniaie13@gmail.com', 
            pass: process.env.EMAIL_PASS || 'frzzyguojnuormtm' 
        }
    });

    jwt.sign({id: user._id}, process.env.JWT_SECRET , { expiresIn: '10m' }, async (err, token) => {
        if (err) return console.error('Error generating token:', err);
        const info = await transporter.sendMail({
        from: '"Omnia Ibrahim 🤩" <omniaie13@gmail.com>',  
        to: user.email, 
        subject: 'E-Commerce', 
        html: emailHtml(user.name , token), 
    });
    console.log('Message sent: %s', info.messageId);
});

};


