// Jest setup file
import "jest";

// Mock axios globally
jest.mock("axios");

// Set test timeout
jest.setTimeout(10000);

// Global test utilities
global.console = {
	...console,
	// Uncomment to suppress console.log during tests
	// log: jest.fn(),
	// debug: jest.fn(),
	// info: jest.fn(),
	// warn: jest.fn(),
	// error: jest.fn(),
};
