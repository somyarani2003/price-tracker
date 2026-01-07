import { NextResponse } from "next/server";

import { connectToDB } from "@/lib/mongoose";
import Product from "@/lib/models/product.model";
import { getEmailNotifType } from "@/scraper/utils";
import { generateEmailBody, sendEmail } from "@/lib/nodemailer";
import { scrapeAmazonProduct } from "@/scraper";
import { getAveragePrice, getHighestPrice, getLowestPrice } from "@/scraper/utils";

export const maxDuration = 300; // Max 300 seconds
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    // ✅ Wait for DB connection
    await connectToDB();

    // Fetch all products
    const products = await Product.find({});

    if (!products || products.length === 0) {
      throw new Error("No products found in DB");
    }

    // Scrape & update each product
    const updatedProducts = await Promise.all(
      products.map(async (currentProduct) => {
        const scrapedProduct = await scrapeAmazonProduct(currentProduct.url);
        if (!scrapedProduct) return null;

        const updatedPriceHistory = [
          ...currentProduct.priceHistory,
          { price: scrapedProduct.currentPrice },
        ];

        const updatedProductData = {
          ...scrapedProduct,
          priceHistory: updatedPriceHistory,
          lowestPrice: getLowestPrice(updatedPriceHistory),
          highestPrice: getHighestPrice(updatedPriceHistory),
          averagePrice: getAveragePrice(updatedPriceHistory),
        };

        const updatedProduct = await Product.findOneAndUpdate(
          { url: updatedProductData.url },
          updatedProductData,
          { new: true } // return the updated document
        );

        // Send email if necessary
        const emailNotifType = getEmailNotifType(scrapedProduct, currentProduct);

        if (emailNotifType && updatedProduct?.users?.length > 0) {
          const productInfo = {
            title: updatedProduct.title,
            url: updatedProduct.url,
          };
          const emailContent = await generateEmailBody(productInfo, emailNotifType);
          const userEmails = updatedProduct.users.map((user: any) => user.email);
          await sendEmail(emailContent, userEmails);
        }

        return updatedProduct;
      })
    );

    return NextResponse.json({
      message: "Products updated successfully",
      data: updatedProducts.filter(Boolean), // remove nulls
    });
  } catch (error: any) {
    console.error("Error in /api/cron:", error);
    return NextResponse.json(
      { message: `Failed to update products: ${error.message}` },
      { status: 500 }
    );
  }
}
