import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';

const LoanPoolModule = buildModule('LoanPoolModule', (m) => {
  const loanPool = m.contract('LoanPool');
  return { loanPool };
});

export default LoanPoolModule;
