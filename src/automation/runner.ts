import { IAutomationScript } from './types';

export class AutomationRunner {
  private scripts: Map<string, IAutomationScript> = new Map();

  registerScript(name: string, script: IAutomationScript): void {
    this.scripts.set(name, script);
    console.log(`📝 Registered script: ${name}`);
  }

  async runScript(name: string): Promise<void> {
    const script = this.scripts.get(name);
    
    if (!script) {
      throw new Error(`Script '${name}' not found. Available scripts: ${Array.from(this.scripts.keys()).join(', ')}`);
    }

    console.log(`🚀 Starting script: ${name}`);
    console.log(`📋 Description: ${script.getDescription()}`);
    
    const startTime = Date.now();
    
    try {
      await script.execute();
      const duration = Date.now() - startTime;
      console.log(`⏱️  Script completed in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      console.log(`💥 Script failed after ${duration}ms`);
      throw error;
    }
  }

  listScripts(): string[] {
    return Array.from(this.scripts.keys());
  }
}
