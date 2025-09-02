import { BrowserAutomation } from "../automation/browser";
import type { IAutomationScript } from "../automation/types";

export class LoginScript implements IAutomationScript {
	getDescription(): string {
		return "Simulates login flow on Milky Way Idle - finds login tab and locates username/password inputs";
	}

	async execute(): Promise<void> {
		const browser = new BrowserAutomation({
			headless: false, // Keep visible to see the login process
			incognito: true, // Use incognito mode
			enableRecording: true, // Enable recording functionality
			viewport: { width: 1920, height: 1080 },
			timeout: 30000,
		});

		try {
			console.log("🚀 Starting Milky Way Idle login automation...");
			await browser.initialize();

			// Navigate to Milky Way Idle
			console.log("🌌 Opening Milky Way Idle...");
			await browser.navigateTo("https://www.milkywayidle.com/");

			// Wait for the page to load completely
			console.log("⏳ Waiting for page to load...");
			await new Promise((resolve) => setTimeout(resolve, 5000));

			// Take initial screenshot
			try {
				await browser.screenshot("./video-e2e/login-initial.png");
				console.log("📸 Initial screenshot taken");
			} catch (error) {
				console.log(
					"⚠️  Could not take initial screenshot:",
					error instanceof Error ? error.message : String(error),
				);
			}

			// Get the page title
			const title = await browser.evaluate(() => document.title);
			console.log(`📄 Page title: ${title}`);

			// Look for login elements
			console.log("🔍 Searching for login elements...");

			// Check for various login-related selectors
			const loginElements = await browser.evaluate(() => {
				// Common login selectors to check
				const selectors = [
					'button[contains(text(), "登录")]',
					'button[contains(text(), "Login")]',
					'a[contains(text(), "登录")]',
					'a[contains(text(), "Login")]',
					'[class*="login"]',
					'[id*="login"]',
					'[data-testid*="login"]',
					'.auth',
					'.signin',
					'.sign-in',
					'#login',
					'#signin',
					'#sign-in',
					'button[type="submit"]',
					'input[type="email"]',
					'input[type="password"]',
					'input[placeholder*="邮箱"]',
					'input[placeholder*="email"]',
					'input[placeholder*="用户名"]',
					'input[placeholder*="username"]',
					'input[placeholder*="密码"]',
					'input[placeholder*="password"]'
				];

				const foundElements: Array<{
					selector: string;
					text: string;
					type: string;
					placeholder: string;
					id: string;
					className: string;
					tagName: string;
				}> = [];

				selectors.forEach(selector => {
					try {
						const elements = document.querySelectorAll(selector);
						elements.forEach((el, index) => {
							const element = el as HTMLElement;
							foundElements.push({
								selector: `${selector}[${index}]`,
								text: element.textContent?.trim() || '',
								type: (element as HTMLInputElement).type || '',
								placeholder: (element as HTMLInputElement).placeholder || '',
								id: element.id || '',
								className: element.className || '',
								tagName: element.tagName
							});
						});
					} catch (e) {
						// Ignore invalid selectors
					}
				});

				// Also search for text-based elements
				const allElements = document.querySelectorAll('*');
				allElements.forEach(el => {
					const text = el.textContent?.trim().toLowerCase();
					if (text && (
						text.includes('登录') || 
						text.includes('login') || 
						text.includes('sign in') ||
						text.includes('账号') ||
						text.includes('密码')
					)) {
						const element = el as HTMLElement;
						foundElements.push({
							selector: `${element.tagName.toLowerCase()}[text="${text}"]`,
							text: element.textContent?.trim() || '',
							type: (element as HTMLInputElement).type || '',
							placeholder: (element as HTMLInputElement).placeholder || '',
							id: element.id || '',
							className: element.className || '',
							tagName: element.tagName
						});
					}
				});

				return foundElements;
			});

			console.log("🎯 Found login-related elements:");
			console.log(JSON.stringify(loginElements, null, 2));

			// Try to find and click login tab/button
			const loginTabFound = await this.findAndClickLoginTab(browser);
			
			if (loginTabFound) {
				// Wait for login form to appear
				await new Promise((resolve) => setTimeout(resolve, 2000));
				
				// Take screenshot after clicking login tab
				try {
					await browser.screenshot("./video-e2e/login-tab-clicked.png");
					console.log("📸 Login tab clicked screenshot taken");
				} catch (error) {
					console.log("⚠️  Could not take login tab screenshot");
				}

				// Look for username/password inputs
				await this.findLoginInputs(browser);
			}

			// Take final screenshot
			try {
				await browser.screenshot("./video-e2e/login-final.png");
				console.log("📸 Final screenshot taken");
			} catch (error) {
				console.log("⚠️  Could not take final screenshot");
			}

			console.log("🎉 Login flow analysis completed!");
			console.log("📁 Screenshots and recordings saved in ./video-e2e/ folder");
			
			// Keep browser open for manual inspection
			console.log("👀 Keeping browser open for 30 seconds for manual inspection...");
			await new Promise((resolve) => setTimeout(resolve, 30000));

		} catch (error) {
			console.error("❌ Error during login automation:", error);
			throw error;
		} finally {
			await browser.close();
		}
	}

	private async findAndClickLoginTab(browser: BrowserAutomation): Promise<boolean> {
		console.log("🔍 Looking for login tab/button...");
		
		const loginSelectors = [
			'button:contains("登录")',
			'button:contains("Login")',
			'a:contains("登录")',
			'a:contains("Login")',
			'[class*="login"]',
			'[id*="login"]',
			'#login',
			'#signin',
			'.login-btn',
			'.auth-btn'
		];

		for (const selector of loginSelectors) {
			try {
				console.log(`🎯 Trying selector: ${selector}`);
				await browser.waitForSelector(selector, 2000);
				await browser.click(selector);
				console.log(`✅ Successfully clicked login element: ${selector}`);
				return true;
			} catch (error) {
				console.log(`❌ Selector not found or not clickable: ${selector}`);
			}
		}

		// Try alternative approach - look for elements by text content
		try {
			const loginFound = await browser.evaluate(() => {
				const allElements = Array.from(document.querySelectorAll('*'));
				for (const el of allElements) {
					const text = el.textContent?.trim().toLowerCase();
					if (text === '登录' || text === 'login' || text === 'sign in') {
						const element = el as HTMLElement;
						if (element.click) {
							element.click();
							return true;
						}
					}
				}
				return false;
			});

			if (loginFound) {
				console.log("✅ Found and clicked login element by text content");
				return true;
			}
		} catch (error) {
			console.log("❌ Could not find login element by text content");
		}

		console.log("⚠️  No login tab/button found");
		return false;
	}

	private async findLoginInputs(browser: BrowserAutomation): Promise<void> {
		console.log("🔍 Looking for username/password input fields...");

		const inputInfo = await browser.evaluate(() => {
			const inputs = Array.from(document.querySelectorAll('input'));
			const foundInputs: Array<{
				type: string;
				placeholder: string;
				id: string;
				name: string;
				className: string;
				selector: string;
			}> = [];

			inputs.forEach((input, index) => {
				foundInputs.push({
					type: input.type || '',
					placeholder: input.placeholder || '',
					id: input.id || '',
					name: input.name || '',
					className: input.className || '',
					selector: `input[${index}]`
				});
			});

			return foundInputs;
		});

		console.log("🎯 Found input fields:");
		console.log(JSON.stringify(inputInfo, null, 2));

		// Look specifically for username/email and password fields
		const usernameFields = inputInfo.filter(input => 
			input.type === 'email' || 
			input.type === 'text' ||
			input.placeholder.toLowerCase().includes('email') ||
			input.placeholder.toLowerCase().includes('username') ||
			input.placeholder.toLowerCase().includes('用户') ||
			input.placeholder.toLowerCase().includes('邮箱') ||
			input.id.toLowerCase().includes('email') ||
			input.id.toLowerCase().includes('username') ||
			input.name.toLowerCase().includes('email') ||
			input.name.toLowerCase().includes('username')
		);

		const passwordFields = inputInfo.filter(input => 
			input.type === 'password' ||
			input.placeholder.toLowerCase().includes('password') ||
			input.placeholder.toLowerCase().includes('密码') ||
			input.id.toLowerCase().includes('password') ||
			input.name.toLowerCase().includes('password')
		);

		if (usernameFields.length > 0) {
			console.log("✅ Found username/email fields:");
			usernameFields.forEach((field, index) => {
				console.log(`   ${index + 1}. Type: ${field.type}, Placeholder: "${field.placeholder}", ID: "${field.id}"`);
			});
		} else {
			console.log("❌ No username/email fields found");
		}

		if (passwordFields.length > 0) {
			console.log("✅ Found password fields:");
			passwordFields.forEach((field, index) => {
				console.log(`   ${index + 1}. Type: ${field.type}, Placeholder: "${field.placeholder}", ID: "${field.id}"`);
			});
		} else {
			console.log("❌ No password fields found");
		}
	}
}
