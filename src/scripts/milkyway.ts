import { IAutomationScript } from '../automation/types';
import { BrowserAutomation } from '../automation/browser';

export class MilkywayScript implements IAutomationScript {
  getDescription(): string {
    return 'Opens Milky Way Idle game in incognito mode with recording capability';
  }

  async execute(): Promise<void> {
    const browser = new BrowserAutomation({
      headless: false, // Keep visible to see the game
      incognito: true, // Use incognito mode as requested
      enableRecording: true, // Enable recording functionality
      viewport: { width: 1920, height: 1080 },
      timeout: 30000
    });

    try {
      console.log('🚀 Starting Milky Way Idle automation...');
      await browser.initialize();
      
      // Navigate to Milky Way Idle
      console.log('🌌 Opening Milky Way Idle...');
      await browser.navigateTo('https://www.milkywayidle.com/');
      
      // Wait for the page to load completely
      console.log('⏳ Waiting for page to load...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Take a screenshot of the initial page
      try {
        await browser.screenshot('./milkyway-initial.png');
        console.log('📸 Initial screenshot taken');
      } catch (error) {
        console.log('⚠️  Could not take initial screenshot:', error.message);
      }
      
      // Get the page title
      const title = await browser.evaluate(() => document.title);
      console.log(`📄 Page title: ${title}`);
      
      // Check if the game loaded successfully
      try {
        // Look for common game elements
        const gameElements = await browser.evaluate(() => {
          const canvas = document.querySelector('canvas');
          const gameContainer = document.querySelector('#game') || 
                               document.querySelector('.game') ||
                               document.querySelector('[class*="game"]');
          const loadingElements = document.querySelectorAll('[class*="loading"], [class*="loader"]');
          
          return {
            hasCanvas: !!canvas,
            hasGameContainer: !!gameContainer,
            loadingElements: loadingElements.length,
            bodyClasses: document.body.className,
            readyState: document.readyState
          };
        });
        
        console.log('🎮 Game detection results:', JSON.stringify(gameElements, null, 2));
        
        if (gameElements.hasCanvas || gameElements.hasGameContainer) {
          console.log('✅ Game appears to have loaded successfully!');
          
          // Wait a bit more for the game to fully initialize
          console.log('⏳ Waiting for game to initialize...');
          await new Promise(resolve => setTimeout(resolve, 5000));
          
          // Take another screenshot after the game loads
          try {
            await browser.screenshot('./milkyway-loaded.png');
            console.log('📸 Game loaded screenshot taken');
          } catch (error) {
            console.log('⚠️  Could not take loaded screenshot:', error.message);
          }
          
        } else {
          console.log('⚠️  Game elements not detected, but page loaded');
        }
        
      } catch (error) {
        console.log('ℹ️  Could not detect game elements, but continuing...');
      }
      
      // Keep the browser open for a while to observe the game
      console.log('👀 Keeping browser open for observation (30 seconds)...');
      console.log('🕹️  You can interact with the game now!');
      
      // Wait for 30 seconds to allow manual interaction
      await new Promise(resolve => setTimeout(resolve, 30000));
      
      // Take a final screenshot
      try {
        await browser.screenshot('./milkyway-final.png');
        console.log('📸 Final screenshot taken');
      } catch (error) {
        console.log('⚠️  Could not take final screenshot:', error.message);
      }
      
      console.log('🎉 Milky Way Idle automation completed successfully!');
      console.log('📁 Screenshots saved: milkyway-initial.png, milkyway-loaded.png, milkyway-final.png');
      
    } catch (error) {
      console.error('❌ Error during automation:', error);
      throw error;
    } finally {
      await browser.close();
    }
  }
}
