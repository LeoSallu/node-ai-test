import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import dotenv from "dotenv";
import { chromium } from "playwright";

dotenv.config();

const google = createGoogleGenerativeAI({
  apiKey: process.env["API_KEY"],
});

async function scraping() {
  const WEBSITE_URL = process.env["WEBSITE_URL"];

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(WEBSITE_URL);

  const screenshot = await page.screenshot({
    fullPage: true,
    path: "screenshot.png",
  });

  const screenshotBase64 = screenshot.toString("base64");

  await analyzeContentByImage(screenshotBase64);

  await browser.close();
}

async function analyzeContentByImage(content) {
  try {
    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "your-prompt",
            },
            {
              type: "image",
              image: `data:image/png;base64,${content}`,
            },
          ],
        },
      ],
    });

    console.log(text);
  } catch (error) {
    console.error("Errore:", error);
  }
}

scraping();
