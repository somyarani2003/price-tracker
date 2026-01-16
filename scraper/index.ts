import axios from "axios";
import * as cheerio from "cheerio";
import { extractCurrency, extractDescription, extractPrice } from "./utils";

export async function scrapeAmazonProduct(url: string) {
  if (!url) return null;

  const API_KEY = process.env.WEBSCRAPING_API_KEY;
  const apiUrl = `https://api.webscrapingapi.com/v2`;

  try {
    const response = await axios.get(apiUrl, {
      params: {
        api_key: API_KEY,
        url: url,
        render_js: false, // Amazon does not need JS rendering
        country: "us",
      },
      timeout: 30000,
    });

    const html = response.data;
    const $ = cheerio.load(html);

    const title = $("#productTitle").text().trim();
    const currentPrice = extractPrice(
      $(".priceToPay span.a-price-whole"),
      $(".a-size-base.a-color-price"),
      $(".a-button-selected .a-color-base")
    );
    const originalPrice = extractPrice(
      $("#priceblock_ourprice"),
      $(".a-price.a-text-price span.a-offscreen"),
      $("#listPrice"),
      $("#priceblock_dealprice")
    );

    const images =
      $("#imgBlkFront").attr("data-a-dynamic-image") ||
      $("#landingImage").attr("data-a-dynamic-image") ||
      "{}";
    const imageUrls = Object.keys(JSON.parse(images));

    const currency = extractCurrency($(".a-price-symbol"));
    const description = extractDescription($);

    const currentPriceValue = Number(currentPrice) || 0;
    const originalPriceValue = Number(originalPrice) || currentPriceValue;

    return {
      url,
      title,
      image: imageUrls[0] || "",
      currency: currency || "$",
      currentPrice: currentPriceValue,
      originalPrice: originalPriceValue,
      priceHistory: [],
      discountRate: 0,
      category: "Amazon",
      reviewsCount: 0,
      stars: 0,
      isOutOfStock: false,
      description,
      lowestPrice: currentPriceValue,
      highestPrice: originalPriceValue,
      averagePrice: currentPriceValue,
    };
  } catch (error: any) {
    console.error("❌ WebScrapingAPI failed:", error.message);
    return null;
  }
}

