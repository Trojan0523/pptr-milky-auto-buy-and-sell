export interface IAutomationScript {
  /**
   * Get a description of what this script does
   */
  getDescription(): string;

  /**
   * Execute the automation script
   */
  execute(): Promise<void>;
}

export interface BrowserConfig {
  headless?: boolean;
  viewport?: {
    width: number;
    height: number;
  };
  userAgent?: string;
  timeout?: number;
  incognito?: boolean;
  enableRecording?: boolean;
}

export interface ScriptResult {
  success: boolean;
  data?: any;
  error?: string;
  duration: number;
}
