import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  async sendVerificationEmail(to: string, link: string) {
    await this.transporter.sendMail({
      to,
      from: process.env.EMAIL_USER,
      subject: 'Verify your email',
      html: `<div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Email Verification</h2>
      <p>Thank you for registering! Click the link below to verify your account:</p>
      <a href="${link}" style="display: inline-block; padding:10px 20px; backgroung-color: #007bff; color: #fff;
      text-decoration: none; border-radius: 5px;"> Verify My Account</a>
      <p> If you didn't request this, you can ignore this email.</p>
      </div>`,
    });
  }
  async sendPasswordResetEmail(to: string, link: string) {
    await this.transporter.sendMail({
      to,
      from: process.env.EMAIL_USER,
      subject: 'Reset your password',
      html: `<p>You can reset your password by clicking on the following link: <a href="${link}">here</a></p>`,
    });
  }
}
