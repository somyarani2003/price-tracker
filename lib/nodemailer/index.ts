import nodemailer from "nodemailer";
import { EmailContent, EmailProductInfo, NotificationType } from "@/types";

export const Notification = {
  WELCOME: "WELCOME",
  CHANGE_OF_STOCK: "CHANGE_OF_STOCK",
  LOWEST_PRICE: "LOWEST_PRICE",
  THRESHOLD_MET: "THRESHOLD_MET",
};

export async function generateEmailBody(
  product: EmailProductInfo,
  type: NotificationType
) {
  const THRESHOLD_PERCENTAGE = 40;

  const shortenedTitle =
    product.title.length > 20
      ? `${product.title.substring(0, 20)}...`
      : product.title;

  let subject = "";
  let body = "";

  switch (type) {
    case Notification.WELCOME:
      subject = `Welcome to Price Tracking for ${shortenedTitle}`;
      body = `
        <div>
          <h2>Welcome to PriceWise 🚀</h2>
          <p>You are now tracking ${product.title}.</p>
          <p>We'll notify you whenever major changes occur!</p>
          <a href="${product.url}" target="_blank">View Product</a>
        </div>
      `;
      break;

    case Notification.CHANGE_OF_STOCK:
      subject = `${shortenedTitle} is back in stock!`;
      body = `
        <h3>${product.title} is now restocked! Hurry!</h3>
        <a href="${product.url}" target="_blank">Buy now</a>
      `;
      break;

    case Notification.LOWEST_PRICE:
      subject = `Lowest Price Alert for ${shortenedTitle}`;
      body = `
        <h3>${product.title} has reached its lowest price ever!</h3>
        <a href="${product.url}" target="_blank">Grab Deal</a>
      `;
      break;

    case Notification.THRESHOLD_MET:
      subject = `More than ${THRESHOLD_PERCENTAGE}% OFF on ${shortenedTitle}`;
      body = `
        <h3>${product.title} has crossed ${THRESHOLD_PERCENTAGE}% discount!</h3>
        <a href="${product.url}" target="_blank">Check Offer</a>
      `;
      break;

    default:
      throw new Error("Invalid notification type.");
  }

  return { subject, body };
}

// ---------- EMAIL TRANSPORTER CONFIG ----------
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: "somyarani698@gmail.com",
    pass: process.env.EMAIL_PASSWORD, // App password (16 chars)
  },
});

// ---------- SEND EMAIL FUNCTION ----------
export const sendEmail = async (emailContent: EmailContent, sendTo: string[]) => {
  console.log("Sending email to:", sendTo);

  try {
    await transporter.sendMail({
      from: `"PriceWise" <somyarani698@gmail.com>`,
      to: sendTo,
      subject: emailContent.subject,
      html: emailContent.body,
    });

    console.log("📩 Email sent successfully");
  } catch (error) {
    console.log("❌ Email send error: ", error);
  }
};

// ---------- TEST EMAIL ----------
export async function testMail() {
  try {
    await transporter.sendMail({
      from: "somyarani698@gmail.com",
      to: "somyarani698@gmail.com",
      subject: "Testing Email Setup",
      text: "If you receive this, SMTP is working!",
    });

    console.log("TEST EMAIL SENT SUCCESSFULLY");
  } catch (error) {
    console.log("TEST EMAIL ERROR:", error);
  }
}
