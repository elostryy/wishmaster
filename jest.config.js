module.exports = {
  globals: {
    'ts-jest': {
      diagnostics: false,
    },
  },
  preset: 'ts-jest',
  modulePathIgnorePatterns: ['dist', 'src/index.ts'],
  transformIgnorePatterns: ['node_modules/(?!@dri)/'],
  coverageDirectory: '<rootDir>/reports/unit',
  coverageReporters: ['text', 'html', 'lcov'],
  testEnvironment: 'node',
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
  collectCoverageFrom: ['src/**/*.ts'],
};
