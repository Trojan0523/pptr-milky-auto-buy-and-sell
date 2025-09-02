#!/usr/bin/env node

import { AutomationRunner } from "./automation/runner";
import { ExampleScript } from "./scripts/example";
import { MilkywayScript } from "./scripts/milkyway";
import { LoginScript } from "./scripts/login";

async function main() {
	console.log("🥛 Milky Idle - Automation Scripts Runner");
	console.log("==========================================");

	const runner = new AutomationRunner();

	try {
		// Register scripts
		runner.registerScript("example", new ExampleScript());
		runner.registerScript("milkyway", new MilkywayScript());
		runner.registerScript("login", new LoginScript());

		// Get script name from command line arguments
		const scriptName = process.argv[2] || "milkyway";

		console.log(`Running script: ${scriptName}`);
		await runner.runScript(scriptName);

		console.log("✅ Script completed successfully!");
	} catch (error) {
		console.error("❌ Error running script:", error);
		process.exit(1);
	}
}

// Always run main when script is executed
main().catch(console.error);
