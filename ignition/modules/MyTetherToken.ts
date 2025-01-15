import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';

const TOTAL_SUPPLY = 1e6 * 1e8;

const MyTetherModule = buildModule('MyTetherModule', (m) => {
  const myUsdt = m.contract('MyTetherToken', [TOTAL_SUPPLY]);
  return { myUsdt };
});

export default MyTetherModule;
