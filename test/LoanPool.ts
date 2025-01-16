import hre from 'hardhat';
import { loadFixture } from '@nomicfoundation/hardhat-toolbox/network-helpers';
import { expect } from 'chai';

describe('LoanPool', () => {
  async function deployLoanPool() {
    const lendToken = await hre.ethers.deployContract('MockTetherToken', [
      hre.ethers.parseUnits('1000', 18),
    ]);
    const loanPool = await hre.ethers.deployContract('LoanPool', [
      await lendToken.getAddress(),
      hre.ethers.parseUnits('10', 18),
    ]);

    const [owner, lender] = await hre.ethers.getSigners();

    return { loanPool, owner, lender };
  }

  describe('Lend ETH', () => {
    it('should allow lender to lend some amount of ethers', async () => {
      const { loanPool, lender } = await loadFixture(deployLoanPool);

      const lendAmount = 1000;
      await loanPool.connect(lender).lendEth({ value: lendAmount });

      const lenderBalance = await loanPool.connect(lender).getBalance();
      expect(lenderBalance).to.equal(lendAmount);

      const poolBalance = await hre.ethers.provider.getBalance(loanPool.target);
      expect(poolBalance).to.equal(lendAmount);
    });

    it('should emit a Lend event if a lender lends some money', async () => {
      const { loanPool, lender } = await loadFixture(deployLoanPool);

      const lendAmount = 1000;
      await expect(loanPool.connect(lender).lendEth({ value: lendAmount }))
        .to.emit(loanPool, 'LendETH')
        .withArgs(lender.address, lendAmount);
    });

    it('should allow lenders to reclaim part of the amount that they lent', async () => {
      const { loanPool, lender } = await loadFixture(deployLoanPool);

      const lendAmount = 1000;
      await loanPool.connect(lender).lendEth({ value: lendAmount });

      const reclaimAmount = 799;
      await loanPool.connect(lender).reclaim(reclaimAmount);

      const remainingBalance = await loanPool.connect(lender).getBalance();
      expect(remainingBalance).to.equal(lendAmount - reclaimAmount);
    });

    it('should revert if lender reclaim more than the amount that they lent', async () => {
      const { loanPool, lender } = await loadFixture(deployLoanPool);
      await loanPool.connect(lender).lendEth({ value: 800 });

      await expect(loanPool.connect(lender).reclaim(1000)).to.be.revertedWith(
        'Can not reclaim more than lent amount'
      );
    });

    it('should repay lenders with the amount that lenders lent', async () => {
      const { loanPool, lender } = await loadFixture(deployLoanPool);

      await loanPool.connect(lender).lendEth({ value: 1000 });
      await loanPool.repayEth();
    });

    it('should emit Repay events if borrower repay lenders', async () => {
      const { loanPool, lender } = await loadFixture(deployLoanPool);

      await loanPool.connect(lender).lendEth({ value: 1000 });
      await expect(loanPool.repayEth())
        .to.emit(loanPool, 'RepayETH')
        .withArgs(lender.address, 1000);
    });
  });
});
