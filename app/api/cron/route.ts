import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/mongoose";
import Product from "@/lib/models/product.model";
import { scrapeAmazonProduct } from "@/scraper";
import {
  getLowestPrice,
  getHighestPrice,
  getAveragePrice,
} from "@/scraper/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    console.log("🚀 Cron API started");

    await connectToDB();

    const products = await Product.find({});
    if (!products.length) {
      return NextResponse.json({ message: "No products found" });
    }

    const updatedProducts = [];

    for (const product of products) {
      try {
        console.log("🔍 Scraping:", product.url);

        const scraped = await scrapeAmazonProduct(product.url);
        if (!scraped) {
          console.log("⚠️ Scraping failed");
          continue;
        }

        const priceHistory = [
          ...product.priceHistory,
          { price: scraped.currentPrice, date: new Date() },
        ];

        const updatedProduct = await Product.findByIdAndUpdate(
          product._id,
          {
            title: scraped.title,
            description: scraped.description,
            currency: scraped.currency,
            image: scraped.image,
            currentPrice: scraped.currentPrice,
            originalPrice: scraped.originalPrice,
            discountRate: scraped.discountRate,
            category: scraped.category,
            reviewsCount: scraped.reviewsCount,
            stars: scraped.stars,
            isOutOfStock: scraped.isOutOfStock,
            priceHistory,
            lowestPrice: getLowestPrice(priceHistory),
            highestPrice: getHighestPrice(priceHistory),
            averagePrice: getAveragePrice(priceHistory),
          },
          { new: true }
        );

        updatedProducts.push(updatedProduct);
      } catch (err) {
        console.error("❌ Product update failed:", err);
      }
    }

    return NextResponse.json({
      success: true,
      updated: updatedProducts.length,
      data: updatedProducts,
    });
  } catch (error: any) {
    console.error("❌ Cron API error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
