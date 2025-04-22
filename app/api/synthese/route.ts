// Imports
import puppeteer from 'puppeteer';
import { marked } from 'marked';
import { NextResponse } from 'next/server';

/**
 * Handles the POST request to convert markdown content into a PDF.
 * 
 * The function reads the markdown from the request body, converts it into HTML,
 * and uses Puppeteer to generate a PDF from the HTML content. The PDF is then returned
 * as an attachment with the response.
 * 
 * @param {Request} req - The incoming HTTP request containing markdown data.
 * 
 * @returns {NextResponse} The response containing the generated PDF as an attachment,
 *         or an error message if an issue occurs during the process.
 * 
 * @throws {Error} If there is any error during the markdown conversion or PDF generation process.
 */
export async function POST(req: Request): Promise<NextResponse> {
  try {
    // Read the body of the request
    const body = await req.json();

    // Get the markdown content
    const { markdown } = body;

    // Convert the markdown into HTML
    const htmlContent = await marked(markdown);

    // Render the PDF with puppetteer
    const isProduction = process.env.NODE_ENV === "production";

    const browser = await puppeteer.launch({
      executablePath: isProduction ? '/usr/bin/chromium-browser' : undefined,
      args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox', 
        '--disable-dev-shm-usage',
        '--disable-gpu', 
        '--disable-software-rasterizer'
      ],
      headless: true,
      timeout: 90000,
      protocolTimeout: 120000,
      // dumpio: true, //For debug
    })
    
    const page = await browser.newPage();

    // Set the PDF width, height and content
    await page.setViewport({ width: 595, height: 842 });
    await page.setContent(htmlContent, {
      waitUntil: 'networkidle0',
      timeout: 60000
    });

    // Generate the PDF with specific settings
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15px',
        right: '15px',
        bottom: '15px',
        left: '15px'
      },
      landscape: false,
      width: '595px',
      height: '842px'
    });

    await browser.close();

    // Send the PDF
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf'
      },
    });
  } catch (error) {
    console.error('Erreur dans le traitement de la requête:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}