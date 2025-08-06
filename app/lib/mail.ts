'use server'

// Imports
import nodemailer from 'nodemailer';

// Create a transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

/**
 * `sendEmail` is an asynchronous function that sends an email using a configured email transporter.
 * It takes an object containing the sender's email, recipient email, subject, and the HTML content of the email.
 * The function attempts to send the email, and logs the result or any error that occurs.
 * 
 * @param {object} params - An object containing the parameters for the email.
 * @param {string} params.email - The sender's email address.
 * @param {string} params.sendTo - The recipient's email address.
 * @param {string} params.subject - The subject line of the email.
 * @param {string} params.text - The HTML content of the email message.
 * 
 * @returns A promise that resolves when the email has been sent or rejected with an error.
 */
export async function sendEmail({
  email,
  sendTo,
  subject,
  text
}: {
  email: string;
  sendTo: string;
  subject: string;
  text: string
}) {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: sendTo,
      subject: subject,
      html: text,
      replyTo: email
    });

    console.log('Message sent: %s', info.messageId);
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

