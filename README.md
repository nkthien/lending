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
npx hardhat test test/<test_file_name>.ts
```

Show test coverage:

```shell
npx hardhat coverage
```

## Deploy:

### in-memory store:

```shell
npx hardhat ignition deploy ./ignition/modules/<contract_name>.ts
```

### hardhat local-vm:

start hardhat node:

```shell
npx hardhat node
```

then open another terminal:

```shell
npx hardhat ignition deploy ./ignition/modules/Lock.ts --network localhost
```

interact with vm:

```shell
npx hardhat console
```

### testnet:

setup env variables:

```shell
npx hardhat vars set ETHERSCAN_API_KEY
#✔ Enter value: ********************************
npx hardhat vars set ETHERSCAN_API_KEY
#✔ Enter value: ********************************
npx hardhat vars set ETHERSCAN_API_KEY
#✔ Enter value: ********************************
```

then run:

```shell
npx hardhat ignition deploy ignition/modules/Lock.ts --network sepolia --deployment-id sepolia-deployment
```

verify deployed contract on etherscan:

```shell
npx hardhat ignition verify sepolia-deployment
```