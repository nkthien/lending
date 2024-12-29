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

this run only on memory, the result will be lost, this is for testing the deployment scripts only.

```shell
npx hardhat ignition deploy ./ignition/modules/<contract_name>.ts
```

### hardhat local-vm:

start a virtual node in local machine:

```shell
npx hardhat node
```

then open another terminal:

```shell
npx hardhat ignition deploy ./ignition/modules/<contract_name>.ts --network localhost
```

interact with vm:

```shell
npx hardhat console
```

### testnet:

adjust hardhat.config.ts networks section with testnet info.

setup following variables:

```shell
npx hardhat vars set OWNER_PRIVATE_KEY
#✔ Enter value: ********************************
npx hardhat vars set INFURA_API_KEY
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