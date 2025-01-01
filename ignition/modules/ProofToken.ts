import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';

const TOTAL_SUPPLY = 1000000;

const ProofTokenModule = buildModule('ProofTokenModule', (m) => {
  const token = m.contract('ProofToken', [TOTAL_SUPPLY]);
  return { token };
});

export default ProofTokenModule;
