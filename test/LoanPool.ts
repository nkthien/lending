import hre from 'hardhat';
import { loadFixture } from '@nomicfoundation/hardhat-toolbox/network-helpers';
import { expect } from 'chai';

describe('LoanPool', () => {
  async function deployLoanPool() {
    const [borrower, lender] = await hre.ethers.getSigners();

    // lender is also the deployer of Tether, hence having all the usdt supply
    const usdt = await hre.ethers.deployContract(
      'MockTetherToken',
      [hre.ethers.parseUnits('1000', 18)],
      lender
    );

    const loanPool = await hre.ethers.deployContract('LoanPool', [
      await usdt.getAddress(),
      hre.ethers.parseUnits('10', 18),
    ]);

    return { usdt, loanPool, borrower, lender };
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

  describe('Lend Token', () => {
    it('should allow lender to lend tokens', async () => {
      const { usdt, loanPool, lender } = await loadFixture(deployLoanPool);

      const loanPoolAddr = await loanPool.getAddress();
      const lendAmount = hre.ethers.parseUnits('1', 18);
      await usdt.connect(lender).approve(loanPoolAddr, lendAmount);

      await expect(
        loanPool.connect(lender).lendToken(lender.address, lendAmount)
      )
        .to.emit(loanPool, 'LendToken')
        .withArgs(lender.address, lendAmount);

      const returnedProofToken = await loanPool.connect(lender).getBalance();
      expect(returnedProofToken).to.equal(lendAmount);
    });

    // TODO: test more cases: insufficient tokens, unapproved...
    // TODO: setup helper function to setup scenarios.

    it('should allow borrower to take tokens from pool', async () => {
      const { usdt, loanPool, lender, borrower } = await loadFixture(
        deployLoanPool
      );

      const loanPoolAddr = await loanPool.getAddress();
      const lendAmount = hre.ethers.parseUnits('1', 18);
      await usdt.connect(lender).approve(loanPoolAddr, lendAmount);
      await loanPool.connect(lender).lendToken(lender.address, lendAmount);

      const takeAmount = lendAmount;
      await expect(loanPool.connect(borrower).takeToken(takeAmount))
        .to.emit(loanPool, 'TakeToken')
        .withArgs(borrower, takeAmount);
    });

    // TODO: test more cases: take partially, take more than having, not the owner...
  });
});
