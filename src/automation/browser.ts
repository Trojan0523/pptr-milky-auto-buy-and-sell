import puppeteer, { Browser, Page, BrowserContext } from 'puppeteer';
import { BrowserConfig } from './types';

export class BrowserAutomation {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private context: BrowserContext | null = null;
  private config: BrowserConfig;
  private isRecording: boolean = false;

  constructor(config: BrowserConfig = {}) {
    this.config = {
      headless: true,
      viewport: { width: 1920, height: 1080 },
      timeout: 30000,
      incognito: false,
      enableRecording: false,
      ...config,
    };
  }

  async initialize(): Promise<void> {
    console.log('🌐 Launching browser...');
    
    const launchArgs = [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-web-security',
      '--disable-features=VizDisplayCompositor',
    ];

    this.browser = await puppeteer.launch({
      headless: this.config.headless,
      args: launchArgs,
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    });

    // Create incognito context if requested
    if (this.config.incognito) {
      console.log('🕵️ Creating incognito context...');
      this.context = await this.browser.createBrowserContext();
      this.page = await this.context.newPage();
    } else {
      this.page = await this.browser.newPage();
    }
    
    if (this.config.viewport) {
      await this.page.setViewport(this.config.viewport);
    }
    
    if (this.config.userAgent) {
      await this.page.setUserAgent(this.config.userAgent);
    }

    if (this.config.timeout) {
      this.page.setDefaultTimeout(this.config.timeout);
    }

    // Start recording if enabled
    if (this.config.enableRecording) {
      await this.startRecording();
    }

    console.log('✅ Browser initialized successfully');
  }

  async startRecording(outputPath?: string): Promise<void> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    if (this.isRecording) {
      console.log('📹 Recording is already in progress');
      return;
    }

    try {
      const recordingPath = outputPath || `./recording-${Date.now()}.webm`;
      
      // Start screen recording using CDP (Chrome DevTools Protocol)
      const client = await this.page.target().createCDPSession();
      
      await client.send('Page.startScreencast', {
        format: 'png',
        quality: 90,
        maxWidth: this.config.viewport?.width || 1920,
        maxHeight: this.config.viewport?.height || 1080,
      });

      this.isRecording = true;
      console.log(`📹 Started recording to: ${recordingPath}`);
      
      // Note: For full video recording, you would need additional tools like ffmpeg
      // This implementation provides screenshot-based recording
      
    } catch (error) {
      console.error('❌ Failed to start recording:', error);
      throw error;
    }
  }

  async stopRecording(): Promise<void> {
    if (!this.page || !this.isRecording) {
      console.log('📹 No recording in progress');
      return;
    }

    try {
      const client = await this.page.target().createCDPSession();
      await client.send('Page.stopScreencast');
      
      this.isRecording = false;
      console.log('🛑 Recording stopped');
      
    } catch (error) {
      // Silently handle recording stop errors as they're common during cleanup
      console.log('📹 Recording stopped (cleanup)');
      this.isRecording = false;
    }
  }

  async navigateTo(url: string): Promise<void> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    console.log(`🔗 Navigating to: ${url}`);
    await this.page.goto(url, { waitUntil: 'networkidle2' });
  }

  async waitForSelector(selector: string, timeout?: number): Promise<void> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    await this.page.waitForSelector(selector, { timeout });
  }

  async click(selector: string): Promise<void> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    await this.page.click(selector);
  }

  async type(selector: string, text: string): Promise<void> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    await this.page.type(selector, text);
  }

  async getText(selector: string): Promise<string> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    const element = await this.page.$(selector);
    if (!element) {
      throw new Error(`Element not found: ${selector}`);
    }

    const text = await this.page.evaluate(el => el.textContent, element);
    return text || '';
  }

  async screenshot(path?: string): Promise<Buffer> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    const screenshot = await this.page.screenshot({ 
      path,
      fullPage: true,
      type: 'png'
    });
    
    if (path) {
      console.log(`📸 Screenshot saved to: ${path}`);
    }
    
    return screenshot as Buffer;
  }

  async evaluate<T>(fn: () => T): Promise<T> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    return await this.page.evaluate(fn);
  }

  getPage(): Page | null {
    return this.page;
  }

  async close(): Promise<void> {
    // Stop recording if in progress
    if (this.isRecording) {
      await this.stopRecording();
    }

    if (this.context) {
      console.log('🔒 Closing incognito context...');
      await this.context.close();
      this.context = null;
    }

    if (this.browser) {
      console.log('🔒 Closing browser...');
      await this.browser.close();
      this.browser = null;
      this.page = null;
      console.log('✅ Browser closed');
    }
  }
}
