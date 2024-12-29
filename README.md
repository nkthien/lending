# Run locally:

## Install dependencies:

```shell
npm install -y
```

## Compile

```shell
npx hardhat compile --typecheck
```

## Test:

```shell
npx hardhat test
```

(have to compile first)

Running a specific test:

```shell
npx hardhat test test/<file_name>.ts
```

Show test coverage:

```shell
npx hardhat coverage
```

## Deploy:

### in-memory store:

This run only on memory, the result will be lost, this is for testing the deployment scripts only.

```shell
npx hardhat ignition deploy ./ignition/modules/<contract_name>.ts
```

### hardhat local-vm:

Start a virtual node in local machine:

```shell
npx hardhat node
```

Then open another terminal:

```shell
npx hardhat ignition deploy ./ignition/modules/<contract_name>.ts --network localhost
```

To interact with vm:

```shell
npx hardhat console
```

### testnet:

To add a network, first, adjust hardhat.config.ts networks section with testnet info.

Then setup following variables:

```shell
npx hardhat vars set OWNER_PRIVATE_KEY
#✔ Enter value: ********************************
npx hardhat vars set INFURA_API_KEY
#✔ Enter value: ********************************
npx hardhat vars set ETHERSCAN_API_KEY
#✔ Enter value: ********************************
```

To start the deployment transaction:

```shell
npx hardhat ignition deploy ignition/modules/<contract_name>.ts --network sepolia --deployment-id <contract_name>-deployment
```

Verifying deployed contract on etherscan:

```shell
npx hardhat ignition verify <contract_name>-deployment
```