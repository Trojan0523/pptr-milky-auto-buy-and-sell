import { BrowserAutomation } from "../automation/browser";
import type { IAutomationScript } from "../automation/types";

export class LoginScript implements IAutomationScript {
	getDescription(): string {
		return "Complete login automation for Milky Way Idle - handles credentials input, captcha detection, and login verification";
	}

	async execute(): Promise<void> {
		// 可以通过环境变量或参数传入登录信息
		const loginCredentials = {
			username: process.env.LOGIN_USERNAME || "your_test_email@example.com",
			password: process.env.LOGIN_PASSWORD || "your_test_password"
		};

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

				// Look for username/password inputs and perform login
				await this.performLogin(browser, loginCredentials);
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

	private async performLogin(browser: BrowserAutomation, credentials: {username: string, password: string}): Promise<void> {
		console.log("🔐 Starting login process...");
		
		// First find the input fields
		await this.findLoginInputs(browser);
		
		// Wait a moment for the page to settle
		await new Promise((resolve) => setTimeout(resolve, 2000));
		
		// Input username/email
		console.log("📝 Entering username/email...");
		const usernameSelectors = [
			'input[type="text"]',
			'input[type="email"]',
			'input[id*="email"]',
			'input[id*="username"]',
			'input[placeholder*="邮箱"]',
			'input[placeholder*="email"]',
			'input[placeholder*="用户名"]',
			'input[placeholder*="username"]',
			'#\\:r1\\:', // 基于之前发现的ID
		];
		
		const usernameEntered = await this.tryInputText(browser, usernameSelectors, credentials.username, "用户名/邮箱");
		
		if (!usernameEntered) {
			console.log("❌ Could not find username input field");
			return;
		}
		
		// Input password
		console.log("🔒 Entering password...");
		const passwordSelectors = [
			'input[type="password"]',
			'input[id*="password"]',
			'input[placeholder*="密码"]',
			'input[placeholder*="password"]',
			'#\\:r2\\:', // 基于之前发现的ID
		];
		
		const passwordEntered = await this.tryInputText(browser, passwordSelectors, credentials.password, "密码");
		
		if (!passwordEntered) {
			console.log("❌ Could not find password input field");
			return;
		}
		
		// Take screenshot after filling credentials
		try {
			await browser.screenshot("./video-e2e/login-credentials-filled.png");
			console.log("📸 Credentials filled screenshot taken");
		} catch (error) {
			console.log("⚠️  Could not take credentials screenshot");
		}
		
		// Look for and handle captcha if present
		await this.handleCaptchaIfPresent(browser);
		
		// Find and click login/submit button
		console.log("🚀 Looking for login submit button...");
		const loginButtonSelectors = [
			'button[type="submit"]',
			'input[type="submit"]',
			'button:contains("登录")',
			'button:contains("Login")',
			'button:contains("提交")',
			'button:contains("Submit")',
			'[class*="submit"]',
			'[class*="login-btn"]',
			'.MuiButton-root', // Material-UI button
		];
		
		const loginSubmitted = await this.tryClickButton(browser, loginButtonSelectors, "登录按钮");
		
		if (loginSubmitted) {
			console.log("✅ Login form submitted successfully!");
			
			// Wait for potential redirect or response
			console.log("⏳ Waiting for login response...");
			await new Promise((resolve) => setTimeout(resolve, 5000));
			
			// Take screenshot after login attempt
			try {
				await browser.screenshot("./video-e2e/login-after-submit.png");
				console.log("📸 Post-login screenshot taken");
			} catch (error) {
				console.log("⚠️  Could not take post-login screenshot");
			}
			
			// Check if login was successful
			await this.checkLoginResult(browser);
		} else {
			console.log("❌ Could not find or click login submit button");
		}
	}
	
	private async tryInputText(browser: BrowserAutomation, selectors: string[], text: string, fieldName: string): Promise<boolean> {
		for (const selector of selectors) {
			try {
				console.log(`🎯 Trying to input ${fieldName} with selector: ${selector}`);
				await browser.waitForSelector(selector, 2000);
				
				// Clear the field first
				await browser.evaluate((sel) => {
					const element = document.querySelector(sel) as HTMLInputElement;
					if (element) {
						element.value = '';
						element.focus();
					}
				}, selector);
				
				await browser.type(selector, text);
				console.log(`✅ Successfully entered ${fieldName}`);
				return true;
			} catch (error) {
				console.log(`❌ Selector failed for ${fieldName}: ${selector}`);
			}
		}
		return false;
	}
	
	private async tryClickButton(browser: BrowserAutomation, selectors: string[], buttonName: string): Promise<boolean> {
		for (const selector of selectors) {
			try {
				console.log(`🎯 Trying to click ${buttonName} with selector: ${selector}`);
				await browser.waitForSelector(selector, 2000);
				await browser.click(selector);
				console.log(`✅ Successfully clicked ${buttonName}`);
				return true;
			} catch (error) {
				console.log(`❌ Selector failed for ${buttonName}: ${selector}`);
			}
		}
		
		// Try alternative approach - find button by text content
		try {
			const buttonFound = await browser.evaluate(() => {
				const buttons = Array.from(document.querySelectorAll('button, input[type="submit"], [role="button"]'));
				for (const btn of buttons) {
					const text = btn.textContent?.trim().toLowerCase();
					if (text && (text.includes('登录') || text.includes('login') || text.includes('提交') || text.includes('submit'))) {
						const element = btn as HTMLElement;
						element.click();
						return true;
					}
				}
				return false;
			});
			
			if (buttonFound) {
				console.log(`✅ Found and clicked ${buttonName} by text content`);
				return true;
			}
		} catch (error) {
			console.log(`❌ Could not find ${buttonName} by text content`);
		}
		
		return false;
	}
	
	private async handleCaptchaIfPresent(browser: BrowserAutomation): Promise<void> {
		console.log("🔍 Checking for captcha/verification...");
		
		// Common captcha selectors
		const captchaSelectors = [
			'.geetest_captcha',
			'.geetest_popup_wrap',
			'[class*="captcha"]',
			'[class*="recaptcha"]',
			'[id*="captcha"]',
			'[id*="recaptcha"]',
			'iframe[src*="recaptcha"]',
			'iframe[src*="geetest"]',
			'.captcha-container',
		];
		
		let captchaFound = false;
		
		for (const selector of captchaSelectors) {
			try {
				await browser.waitForSelector(selector, 1000);
				captchaFound = true;
				console.log(`🤖 Captcha detected: ${selector}`);
				break;
			} catch (error) {
				// Continue checking other selectors
			}
		}
		
		if (captchaFound) {
			console.log("🚨 CAPTCHA/验证码检测到！");
			console.log("👆 请手动完成验证码验证，脚本将等待60秒...");
			console.log("⏰ 如果需要更多时间，请适当延长等待时间");
			
			// Take screenshot of captcha
			try {
				await browser.screenshot("./video-e2e/login-captcha-detected.png");
				console.log("📸 Captcha screenshot taken");
			} catch (error) {
				console.log("⚠️  Could not take captcha screenshot");
			}
			
			// Wait for user to complete captcha manually
			const waitTime = 60000; // 60 seconds
			console.log(`⏳ 等待 ${waitTime/1000} 秒供您手动完成验证码...`);
			
			let timeElapsed = 0;
			const checkInterval = 5000; // Check every 5 seconds
			
			while (timeElapsed < waitTime) {
				await new Promise((resolve) => setTimeout(resolve, checkInterval));
				timeElapsed += checkInterval;
				
				// Check if captcha is still present
				let stillPresent = false;
				for (const selector of captchaSelectors) {
					try {
						await browser.waitForSelector(selector, 500);
						stillPresent = true;
						break;
					} catch (error) {
						// Continue checking
					}
				}
				
				if (!stillPresent) {
					console.log("✅ 验证码似乎已完成！继续登录流程...");
					break;
				}
				
				const remaining = (waitTime - timeElapsed) / 1000;
				console.log(`⏰ 剩余等待时间: ${remaining} 秒`);
			}
			
			// Take screenshot after captcha handling
			try {
				await browser.screenshot("./video-e2e/login-after-captcha.png");
				console.log("📸 Post-captcha screenshot taken");
			} catch (error) {
				console.log("⚠️  Could not take post-captcha screenshot");
			}
		} else {
			console.log("✅ 未检测到验证码，继续登录流程");
		}
	}
	
	private async checkLoginResult(browser: BrowserAutomation): Promise<void> {
		console.log("🔍 Checking login result...");
		
		// Check for common success indicators
		const successIndicators = [
			// URL changes
			() => browser.evaluate(() => window.location.href),
			// Success messages
			() => browser.evaluate(() => {
				const successTexts = ['登录成功', '欢迎', 'welcome', 'dashboard', '主页'];
				const allText = document.body.textContent?.toLowerCase() || '';
				return successTexts.some(text => allText.includes(text.toLowerCase()));
			}),
			// Check for user profile elements
			() => browser.evaluate(() => {
				const profileSelectors = ['.user-profile', '.avatar', '[class*="profile"]', '[class*="user"]'];
				return profileSelectors.some(sel => document.querySelector(sel) !== null);
			}),
		];
		
		// Check for common error indicators
		const errorIndicators = [
			() => browser.evaluate(() => {
				const errorTexts = ['登录失败', '密码错误', '用户名错误', 'login failed', 'invalid', 'error'];
				const allText = document.body.textContent?.toLowerCase() || '';
				return errorTexts.some(text => allText.includes(text.toLowerCase()));
			}),
		];
		
		try {
			const currentUrl = await browser.evaluate(() => window.location.href);
			console.log(`📍 Current URL: ${currentUrl}`);
			
			const hasError = await errorIndicators[0]();
			if (hasError) {
				console.log("❌ 检测到登录失败的迹象");
				return;
			}
			
			const hasSuccess = await successIndicators[1]();
			if (hasSuccess) {
				console.log("✅ 检测到登录成功的迹象！");
				return;
			}
			
			console.log("ℹ️  无法确定登录结果，请查看浏览器页面");
			
		} catch (error) {
			console.log("⚠️  检查登录结果时出错:", error);
		}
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
