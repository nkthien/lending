import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';

const TOTAL_SUPPLY = 1000000;

const TokenModule = buildModule('TokenModule', (m) => {
  const token = m.contract('Token', [TOTAL_SUPPLY]);
  return { token };
});

export default TokenModule;
