# PulsarStrikeSeries Unit Tests

This directory contains comprehensive unit tests for the PulsarStrikeSeries smart contract.

## Test Coverage

The test suite covers the following functionality:

### 1. Deployment Tests
- Contract deployment verification
- Constants validation (MIN_DURATION, MAX_DURATION)

### 2. Market Creation Tests
- Successful market creation with valid parameters
- Duplicate market prevention
- Duration validation (minimum and maximum boundaries)
- Market details storage verification

### 3. Voting Tests
- Market lock time enforcement
- User voting participation tracking
- Market listing functionality

### 4. Market Resolution Tests
- Creator resolution permissions
- Market state management
- Resolution workflow

### 5. Multiple Markets Tests
- Concurrent market handling
- Independent market state management

### 6. Edge Cases
- Non-existent market handling
- Empty market ID support
- Duration boundary testing

### 7. Access Control Tests
- Market creation permissions
- Creator tracking for each market

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests with gas reporting
```bash
npm run test:gas
```

### Run tests with coverage
```bash
npm run test:coverage
```

### Run tests in watch mode (if supported)
```bash
npm run test:watch
```

## Test Configuration

The tests use the following setup:

- **Test Framework**: Hardhat + Chai
- **FHE Mocking**: Enabled via `@fhevm/hardhat-plugin`
- **Network**: Hardhat local network (chainId: 31337)
- **Time Manipulation**: `@nomicfoundation/hardhat-network-helpers`

## Key Features

### FHE Mock Support
Tests run with FHE mocking enabled, allowing testing of encrypted vote functionality without requiring actual FHE infrastructure.

### Time-based Testing
Uses Hardhat's time manipulation helpers to test time-dependent functionality like market lock times.

### Event Testing
Validates contract events emission with correct parameters.

### Error Testing
Ensures proper revert behavior for invalid operations with custom error messages.

## Test Structure

Each test suite follows this pattern:

```javascript
describe("Feature Name", function () {
  beforeEach(async function () {
    // Setup code (deploy contract, create test data, etc.)
  });

  it("Should perform specific action", async function () {
    // Test assertions
  });
});
```

## Adding New Tests

When adding new tests:

1. Place them in logical test suites
2. Use descriptive test names
3. Include setup in `beforeEach` hooks
4. Clean up state between tests
5. Test both success and failure cases
6. Verify events and state changes

## Notes

- The `hasVoted` mapping is private and cannot be directly tested. Indirect verification is done through transaction reverts.
- Indexed event parameters (like `marketId`) are emitted as hashes and cannot be directly compared in tests.
- FHE operations use mocked values in tests. Integration testing on actual FHE network is recommended before deployment.

## Test Results

Current test status: **20 passing** (250ms)

All critical functionality is covered by automated tests.
