# DeFi Lending Protocol Requirements

## Project Goal
{
  "primary_goal": "Create a decentralized lending protocol on Ethereum",
  "key_objectives": [
    "Enable users to lend ETH and ERC20 tokens",
    "Implement collateralization mechanism",
    "Provide automated liquidation system",
    "Ensure secure interest calculation and distribution"
  ]
}

## System Architecture
{
  "smart_contracts": {
    "LoanPool": {
      "purpose": "Main contract handling lending operations",
      "key_features": [
        "ETH lending",
        "ERC20 token lending",
        "Collateral management",
        "Liquidation handling",
        "Price feed integration"
      ],
      "dependencies": [
        "ProofToken",
        "Chainlink Price Feeds",
        "OpenZeppelin Ownable"
      ]
    },
    "ProofToken": {
      "purpose": "Track lending positions and interest",
      "key_features": [
        "Position tracking",
        "Interest calculation",
        "Holder management"
      ],
      "parameters": {
        "apr": "5%",
        "basis_points": 10000,
        "interest_calculation": "time-based pro-rata"
      }
    }
  }
}

## Technical Specifications
{
  "technology_stack": {
    "smart_contracts": "Solidity ^0.8.28",
    "development_framework": "Hardhat",
    "testing_framework": "TypeScript",
    "external_dependencies": [
      "OpenZeppelin Contracts",
      "Chainlink Price Feeds"
    ]
  },
  "core_formulas": {
    "interest_calculation": {
      "variables": {
        "timeElapsed": "time since lending (seconds)",
        "BASIS_POINTS": 10000,
        "ANNUAL_INTEREST_RATE_BPS": 500,
        "SECONDS_PER_YEAR": "365 days"
      },
      "formula_steps": [
        "timeElapsedRatio = (timeElapsed * BASIS_POINTS) / SECONDS_PER_YEAR",
        "totalInterestRate = BASIS_POINTS * BASIS_POINTS + (ANNUAL_INTEREST_RATE_BPS * timeElapsedRatio)",
        "repayAmount = (principalAmount * totalInterestRate) / (BASIS_POINTS * BASIS_POINTS)"
      ]
    }
  }
}

## Security Requirements
{
  "access_control": {
    "pattern": "OpenZeppelin Ownable",
    "restricted_functions": [
      "takeToken",
      "repayToken",
      "setParameters"
    ]
  },
  "validation_checks": {
    "price_feed": [
      "Check for stale prices",
      "Validate price is positive",
      "Verify timestamp within threshold"
    ],
    "transfers": [
      "Verify successful transfer",
      "Check balance sufficiency",
      "Prevent overflow"
    ]
  }
}

## Expected Behavior
{
  "lending_flow": {
    "eth_lending": [
      "User sends ETH to contract",
      "Contract mints proof tokens 1:1",
      "Update holder registry"
    ],
    "token_lending": [
      "User approves token transfer",
      "Contract transfers tokens",
      "Mint proof tokens 1:1",
      "Update holder registry"
    ],
    "liquidation": [
      "Monitor collateral value",
      "Compare against threshold",
      "Execute liquidation if below threshold",
      "Distribute funds to lenders"
    ]
  }
}

## Testing Requirements
{
  "test_categories": [
    "Lending operations",
    "Interest calculations",
    "Liquidation scenarios",
    "Security measures"
  ],
  "test_coverage": {
    "minimum_percentage": 95,
    "critical_paths": [
      "Interest calculation",
      "Liquidation logic",
      "Token transfers"
    ]
  }
} 