import { IAutomationScript } from '../automation/types';
import { BrowserAutomation } from '../automation/browser';

export class ExampleScript implements IAutomationScript {
  getDescription(): string {
    return 'Example automation script that visits GitHub and takes a screenshot';
  }

  async execute(): Promise<void> {
    const browser = new BrowserAutomation({
      headless: false, // Set to true for headless mode
      viewport: { width: 1920, height: 1080 }
    });

    try {
      await browser.initialize();
      
      // Navigate to GitHub
      await browser.navigateTo('https://github.com');
      
      // Wait for the page to load
      await browser.waitForSelector('header');
      
      // Take a screenshot
      await browser.screenshot('./github-screenshot.png');
      
      // Get the page title
      const title = await browser.evaluate(() => document.title);
      console.log(`📄 Page title: ${title}`);
      
      // Search for a repository (example)
      const searchSelector = '[data-target="qbsearch-input.inputButtonText"]';
      try {
        await browser.waitForSelector(searchSelector, 5000);
        await browser.click(searchSelector);
        
        const inputSelector = '#query-builder-test';
        await browser.waitForSelector(inputSelector, 5000);
        await browser.type(inputSelector, 'typescript');
        
        console.log('🔍 Searched for "typescript"');
        
        // Wait a bit to see the search results
        await new Promise(resolve => setTimeout(resolve, 2000));
        
      } catch (error) {
        console.log('ℹ️  Search functionality might have changed, skipping search demo');
      }
      
      console.log('🎉 Example script completed successfully!');
      
    } finally {
      await browser.close();
    }
  }
}
