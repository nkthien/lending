import hre from 'hardhat';
import { expect } from 'chai';
import {
  loadFixture,
  time,
} from '@nomicfoundation/hardhat-toolbox/network-helpers';

describe('ProofToken', () => {
  const TOTAL_SUPPLY = 1000000;

  async function deployToken() {
    const ProofToken = await hre.ethers.getContractFactory('ProofToken');
    const [owner, receiver] = await hre.ethers.getSigners();
    const token = await ProofToken.deploy(owner, TOTAL_SUPPLY);

    return { token, owner, receiver };
  }

  describe('Deployment', () => {
    it('should set owner with the deployer address', async () => {
      const { token, owner } = await loadFixture(deployToken);

      expect(await token.owner()).to.equal(owner);
    });

    it('should set supply tokens to owner', async () => {
      const { token, owner } = await loadFixture(deployToken);

      const ownerBalance = await token.getBalance(owner);
      expect(ownerBalance).to.equal(TOTAL_SUPPLY);
    });
  });

  describe('Transfer', () => {
    it('should transfer to target address if balance is sufficient', async () => {
      const { token, owner, receiver } = await loadFixture(deployToken);

      const transferredAmount = TOTAL_SUPPLY * 0.9;
      await token.transfer(receiver.address, transferredAmount);

      const otherAccBalance = await token.getBalance(receiver);
      expect(otherAccBalance).to.equal(transferredAmount);
    });

    it('should revert if balance is insufficient', async () => {
      const { token, owner, receiver } = await loadFixture(deployToken);

      const transferredAmount = TOTAL_SUPPLY * 1.1;

      await expect(
        token.transfer(receiver.address, transferredAmount)
      ).revertedWith('Insufficient balance');
    });

    it('should revert if called by someone which is not the owner', async () => {
      const { token, owner, receiver } = await loadFixture(deployToken);
      const transferredAmount = TOTAL_SUPPLY * 0.9;

      await expect(
        token.connect(receiver).transfer(receiver, transferredAmount)
      ).revertedWithCustomError(token, 'OwnableUnauthorizedAccount');
    });

    it('should emit a Transfer event when the tokens transferred successfully', async () => {
      const { token, owner, receiver } = await loadFixture(deployToken);

      const transferredAmount = TOTAL_SUPPLY * 0.9;

      await expect(token.transfer(receiver, transferredAmount))
        .to.emit(token, 'Transfer')
        .withArgs(receiver.address, transferredAmount);
    });
  });

  it('should let owner get all addresses of token holders', async () => {
    const { token, owner, receiver } = await loadFixture(deployToken);

    const transferredAmount = TOTAL_SUPPLY * 0.9;
    await token.transfer(receiver, transferredAmount);

    const holders = await token.getAllHolders();
    expect([...holders]).to.have.members([owner.address, receiver.address]);
  });

  it('should calculate the repay amount with 5% apr after 1 year', async () => {
    const { token, owner, receiver } = await loadFixture(deployToken);

    const transferAmount = 1000;
    await token.transfer(receiver, transferAmount);

    const oneYearInSecs = 365 * 24 * 60 * 60;
    await time.increaseTo((await time.latest()) + oneYearInSecs);

    const repayAmount = await token.getRepayAmount(receiver);
    expect(repayAmount).to.be.equal(1050);
  });

  it('should calculate the repay amount with 5% apr after 6 months', async () => {
    const { token, owner, receiver } = await loadFixture(deployToken);

    const transferAmount = 1000;
    await token.transfer(receiver, transferAmount);

    const sixMonthsInSec = 180 * 24 * 60 * 60;
    await time.increaseTo((await time.latest()) + sixMonthsInSec);

    const repayAmount = await token.getRepayAmount(receiver);
    expect(repayAmount).to.be.equal(1020);
  });
});
