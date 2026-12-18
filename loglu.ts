// logger.ts
import { appendFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import "colors";

// 📁 Configuration
const LOG_DIR = "./logs";
const LOG_FILE = path.join(LOG_DIR, `app-${new Date().toISOString().split("T")[0]}.log`);

// 🔧 Log Levels
type LogLevel = "DEBUG" | "INFO" | "SUCCESS" | "WARN" | "ERROR" | "FATAL";

const levelConfig: Record<LogLevel, { color: string; emoji: string; priority: number }> = {
  DEBUG:   { color: "gray",    emoji: "🐛", priority: 0 },
  INFO:    { color: "blue",    emoji: "ℹ️",  priority: 1 },
  SUCCESS: { color: "green",   emoji: "✅", priority: 2 },
  WARN:    { color: "yellow",  emoji: "⚠️",  priority: 3 },
  ERROR:   { color: "red",     emoji: "❌", priority: 4 },
  FATAL:   { color: "magenta", emoji: "💀", priority: 5 },
};

// 🎚️ Minimum log level to display
let currentLevel: LogLevel = "DEBUG";
let saveToFile = true;
let initialized = false;

// 🔒 Ensure the logs directory exists
if (saveToFile && !existsSync(LOG_DIR)) {
  mkdir(LOG_DIR, { recursive: true }).catch(() => {});
}

// 🧠 Main logging function
function log(level: LogLevel, message: string, ...args: any[]) {
  const config = levelConfig[level];
  const minPriority = levelConfig[currentLevel].priority;

  if (config.priority < minPriority) return;

  const now = new Date();
  const timestamp = now.toISOString().replace("T", " ").split(".")[0];

  // 📺 Console output with colors
  const levelText = `[${level}]`.bold;
  // @ts-ignore - colors extends String prototype dynamically
  const coloredLevel = levelText[config.color as keyof String];
  const prefix = `${timestamp.gray} ${config.emoji} ${coloredLevel}`;
  
  console.log(prefix, message, ...args);

  // 💾 Save to file (without colors)
  if (saveToFile) {
    const plainLine = `[${timestamp}] [${level}] ${message} ${args.map(a => 
      typeof a === "object" ? JSON.stringify(a, null, 2) : String(a)
    ).join(" ")}\n`;
    
    appendFile(LOG_FILE, plainLine).catch(err => {
      console.error("Failed to write to log file:".red, err);
    });
  }
}

// 🚀 Public API
export const logger = {
  debug:   (msg: string, ...args: any[]) => log("DEBUG", msg, ...args),
  info:    (msg: string, ...args: any[]) => log("INFO", msg, ...args),
  success: (msg: string, ...args: any[]) => log("SUCCESS", msg, ...args),
  warn:    (msg: string, ...args: any[]) => log("WARN", msg, ...args),
  error:   (msg: string, ...args: any[]) => log("ERROR", msg, ...args),
  fatal:   (msg: string, ...args: any[]) => log("FATAL", msg, ...args),

  setLevel: (level: LogLevel) => {
    currentLevel = level;
    log("INFO", `Log level changed to: ${level}`);
  },

  setSaveToFile: (enabled: boolean) => {
    saveToFile = enabled;
  },

  // 🛡️ Initialize global error handlers
  init: () => {
    if (initialized) return;
    initialized = true;

    // Catch uncaught exceptions (sync errors that crash the app)
    process.on("uncaughtException", (error: Error) => {
      logger.fatal("Uncaught Exception:", error.message);
      logger.fatal("Stack trace:", error.stack || "No stack trace available");
      
      // Give time for the log to be written before exiting
      setTimeout(() => process.exit(1), 1000);
    });

    // Catch unhandled promise rejections (async errors without .catch())
    process.on("unhandledRejection", (reason: any, promise: Promise<any>) => {
      const errorMessage = reason instanceof Error 
        ? reason.message 
        : String(reason);
      const errorStack = reason instanceof Error 
        ? reason.stack 
        : "No stack trace available";
        
      logger.error("Unhandled Promise Rejection:", errorMessage);
      logger.error("Stack trace:", errorStack);
    });

    // Catch Node.js warnings (deprecated APIs, etc.)
    process.on("warning", (warning: Error) => {
      logger.warn(`Node.js Warning: ${warning.name} - ${warning.message}`);
    });

    // Catch SIGINT (Ctrl+C) for graceful shutdown
    process.on("SIGINT", () => {
      logger.info("Received SIGINT. Shutting down gracefully...");
      setTimeout(() => process.exit(0), 500);
    });

    // Catch SIGTERM (termination signal)
    process.on("SIGTERM", () => {
      logger.info("Received SIGTERM. Shutting down gracefully...");
      setTimeout(() => process.exit(0), 500);
    });

    logger.success("Global error handlers initialized");
  },
};