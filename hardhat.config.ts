import { HardhatUserConfig, vars } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';

const ETHERSCAN_API_KEY = vars.get('ETHERSCAN_API_KEY');
const INFURA_API_KEY = vars.get('INFURA_API_KEY');
const OWNER_PRIVATE_KEY = vars.get('OWNER_PRIVATE_KEY');

const config: HardhatUserConfig = {
  solidity: '0.8.28',
  etherscan: {
    apiKey: ETHERSCAN_API_KEY,
  },
  networks: {
    sepolia: {
      url: `https://sepolia.infura.io/v3/${INFURA_API_KEY}`,
      accounts: [OWNER_PRIVATE_KEY],
    },
  },
  mocha: {
    fullTrace: false,
  },
};

export default config;
