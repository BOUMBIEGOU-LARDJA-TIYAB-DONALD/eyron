import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

let transporter = null;

async function initMailer() {
    try {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        // Tester la connexion
        await transporter.verify();
        console.log('✅ Mailer configuré avec succès');
        return transporter;
    } catch (error) {
        console.error('❌ Erreur configuration mailer:', error.message);
        return null;
    }
}

export { initMailer };
export default transporter;
