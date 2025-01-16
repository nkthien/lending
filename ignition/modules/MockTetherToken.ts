import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';

const TOTAL_SUPPLY = 1000n * 10n ** 18n;

const MockTetherModule = buildModule('MockTetherModule', (m) => {
  const myUsdt = m.contract('MockTetherToken', [TOTAL_SUPPLY]);
  return { myUsdt };
});

export default MockTetherModule;
