import hre from 'hardhat';
import { loadFixture } from '@nomicfoundation/hardhat-toolbox/network-helpers';
import { expect } from 'chai';
import type { HardhatEthersSigner } from '@nomicfoundation/hardhat-ethers/signers';
import { LoanPool, MockTetherToken } from '../typechain-types';

describe('LoanPool', () => {
  async function deployPool() {
    const [borrower, lender] = await hre.ethers.getSigners();

    // lender is also the deployer of Tether, hence having all the usdt supply
    const usdt = await hre.ethers.deployContract(
      'MockTetherToken',
      [hre.ethers.parseUnits('1000', 18)],
      lender
    );

    const priceFeed = await hre.ethers.deployContract('MockAggregatorV3');

    // borrower is the owner of the created pool
    const pool = await hre.ethers.deployContract('LoanPool', [
      await usdt.getAddress(),
      hre.ethers.parseUnits('10', 18),
      await priceFeed.getAddress(),
    ]);

    return { usdt, pool, borrower, lender, priceFeed };
  }

  describe('Lend ETH', () => {
    it('should allow lender to lend some amount of ethers', async () => {
      const { pool, lender } = await loadFixture(deployPool);

      const lendAmount = 1000;
      await pool.connect(lender).lendEth({ value: lendAmount });

      const lenderBalance = await pool.connect(lender).getBalance();
      expect(lenderBalance).to.equal(lendAmount);

      const poolBalance = await hre.ethers.provider.getBalance(pool.target);
      expect(poolBalance).to.equal(lendAmount);
    });

    it('should emit a Lend event if a lender lends some money', async () => {
      const { pool, lender } = await loadFixture(deployPool);

      const lendAmount = 1000;
      await expect(pool.connect(lender).lendEth({ value: lendAmount }))
        .to.emit(pool, 'LendETH')
        .withArgs(lender.address, lendAmount);
    });

    it('should allow lenders to reclaim part of the amount that they lent', async () => {
      const { pool, lender } = await loadFixture(deployPool);

      const lendAmount = 1000;
      await pool.connect(lender).lendEth({ value: lendAmount });

      const reclaimAmount = 799;
      await pool.connect(lender).reclaim(reclaimAmount);

      const remainingBalance = await pool.connect(lender).getBalance();
      expect(remainingBalance).to.equal(lendAmount - reclaimAmount);
    });

    it('should revert if lender reclaim more than the amount that they lent', async () => {
      const { pool, lender } = await loadFixture(deployPool);
      await pool.connect(lender).lendEth({ value: 800 });

      await expect(pool.connect(lender).reclaim(1000)).to.be.revertedWith(
        'Can not reclaim more than lent amount'
      );
    });

    it('should repay lenders with the amount that lenders lent', async () => {
      const { pool, lender } = await loadFixture(deployPool);

      await pool.connect(lender).lendEth({ value: 1000 });
      await pool.repayEth();
    });

    it('should emit Repay events if borrower repay lenders', async () => {
      const { pool, lender, borrower } = await loadFixture(deployPool);

      await pool.connect(lender).lendEth({ value: 1000 });
      await expect(pool.connect(borrower).repayEth())
        .to.emit(pool, 'RepayETH')
        .withArgs(lender.address, 1000);
    });
  });

  describe('Lend & Repay Token', () => {
    it('should allow lender to lend tokens', async () => {
      const { usdt, pool, lender } = await loadFixture(deployPool);

      const poolAddr = await pool.getAddress();
      const lendAmount = hre.ethers.parseUnits('1', 18);
      await usdt.connect(lender).approve(poolAddr, lendAmount);

      await expect(pool.connect(lender).lendToken(lender.address, lendAmount))
        .to.emit(pool, 'LendToken')
        .withArgs(lender.address, lendAmount);

      const returnedProofToken = await pool.connect(lender).getBalance();
      expect(returnedProofToken).to.equal(lendAmount);
    });

    // TODO: test more cases: insufficient tokens, unapproved...
    // TODO: setup helper function to setup scenarios.

    it('should allow borrower to take tokens from pool', async () => {
      const { usdt, pool, lender, borrower } = await loadFixture(deployPool);

      await lend(lender, pool, usdt, 1000);

      await expect(pool.connect(borrower).takeToken(1000))
        .to.emit(pool, 'TakeToken')
        .withArgs(borrower, 1000);
    });

    it('should repay the lenders with higher amount', async () => {
      const { usdt, pool, lender, borrower } = await loadFixture(deployPool);

      await lend(lender, pool, usdt, 1000);

      // transfer to pool some more usdt in order to pay interest
      const poolAddr = await pool.getAddress();
      await usdt.connect(lender).transfer(poolAddr, 50);

      await expect(pool.connect(borrower).repayToken())
        .to.emit(pool, 'RepayToken')
        .withArgs(lender, 1050);
    });

    it('should not allow different person than borrower to call repay function', async () => {
      const { usdt, pool, lender } = await loadFixture(deployPool);

      await lend(lender, pool, usdt, 1000);

      // transfer to pool some more usdt in order to pay interest
      const poolAddr = await pool.getAddress();
      await usdt.connect(lender).transfer(poolAddr, 50);

      await expect(pool.connect(lender).repayToken()).revertedWithCustomError(
        pool,
        'OwnableUnauthorizedAccount'
      );
    });

    it('should liquidate collaterals if price below or equal threshold', async () => {
      const { usdt, pool, lender, priceFeed } = await loadFixture(deployPool);

      await lend(lender, pool, usdt, 1000);

      // simulate price dropping below threshold, TODO: fix hardcoding collateralAmount, currently = 1000
      await priceFeed.setPrice(1);

      // simulate the usdt after selling the collaterals // TODO: replace this after implementing sellingCollateral
      const poolAddr = await pool.getAddress();
      await usdt.connect(lender).transfer(poolAddr, 50);

      await expect(pool.connect(lender).liquidate())
        .to.emit(pool, 'RepayToken')
        .withArgs(lender, 1050);
    });

    it('should not liquidate collaterals if price is above threshold', async () => {
      const { usdt, pool, lender, priceFeed } = await loadFixture(deployPool);

      await lend(lender, pool, usdt, 1000);

      // simulate price above threshold
      await priceFeed.setPrice(2);

      // transfer to pool some more usdt in order to pay interest
      const poolAddr = await pool.getAddress();
      // simulate the usdt after selling the collaterals
      await usdt.connect(lender).transfer(poolAddr, 50);

      await expect(pool.connect(lender).liquidate()).revertedWithCustomError(
        pool,
        'NotYetMeetThreshold'
      );
    });

    async function lend(
      lender: HardhatEthersSigner,
      pool: LoanPool,
      usdt: MockTetherToken,
      amount: number
    ): Promise<void> {
      const poolAddr = await pool.getAddress();
      await usdt.connect(lender).approve(poolAddr, amount);
      await pool.connect(lender).lendToken(lender.address, amount);
    }

    // TODO: test more cases: take partially, take more than having, not the owner...
  });
});
