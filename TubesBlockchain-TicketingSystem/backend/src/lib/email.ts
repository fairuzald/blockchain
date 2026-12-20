import fs from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { env } from '../config/env';

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465, // true for 465, false for other ports
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  private async loadTemplate(
    templateName: string,
    data: Record<string, string>
  ): Promise<string> {
    const templatePath = path.join(
      process.cwd(),
      'src/templates/email',
      templateName
    );

    let html = await fs.readFile(templatePath, 'utf-8');

    for (const [key, value] of Object.entries(data)) {
      html = html.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }

    return html;
  }

  async sendVerificationEmail(email: string, token: string) {
    // Skip email in development if SMTP not configured
    if (!env.SMTP_USER || !env.SMTP_PASS) {
      console.log(`📧 [DEV] Verification email skipped for ${email}`);
      console.log(`   Token: ${token}`);
      console.log(`   Link: ${env.FRONTEND_URL}/verify-email?token=${token}`);
      return;
    }

    const link = `${env.FRONTEND_URL}/verify-email?token=${token}`;
    const html = await this.loadTemplate('verification.html', { link });

    await this.transporter.sendMail({
      from: env.SMTP_FROM,
      to: email,
      subject: 'Verify your email - Ticketing System',
      html,
    });
  }

  async sendPasswordResetEmail(email: string, token: string) {
    // Skip email in development if SMTP not configured
    if (!env.SMTP_USER || !env.SMTP_PASS) {
      console.log(`📧 [DEV] Password reset email skipped for ${email}`);
      console.log(`   Token: ${token}`);
      console.log(`   Link: ${env.FRONTEND_URL}/reset-password?token=${token}`);
      return;
    }

    const link = `${env.FRONTEND_URL}/reset-password?token=${token}`;
    const html = await this.loadTemplate('password-reset.html', { link });

    await this.transporter.sendMail({
      from: env.SMTP_FROM,
      to: email,
      subject: 'Reset your password - Ticketing System',
      html,
    });
  }
}

export const emailService = new EmailService();
