import hre from 'hardhat';
import { expect } from 'chai';
import { loadFixture } from '@nomicfoundation/hardhat-toolbox/network-helpers';

describe('ProofToken', () => {
  const TOTAL_SUPPLY = 1000000;

  async function deployToken() {
    const ProofToken = await hre.ethers.getContractFactory('ProofToken');
    const [owner, otherAcc] = await hre.ethers.getSigners();
    const token = await ProofToken.deploy(owner, TOTAL_SUPPLY);

    return { token, owner, otherAcc };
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
      const { token, owner, otherAcc } = await loadFixture(deployToken);

      const transferredAmount = TOTAL_SUPPLY * 0.9;
      await token.transfer(owner, otherAcc.address, transferredAmount);

      const otherAccBalance = await token.getBalance(otherAcc);
      expect(otherAccBalance).to.equal(transferredAmount);
    });

    it('should revert if balance is insufficient', async () => {
      const { token, owner, otherAcc } = await loadFixture(deployToken);

      const transferredAmount = TOTAL_SUPPLY * 1.1;

      await expect(
        token.transfer(owner, otherAcc.address, transferredAmount)
      ).revertedWith('Insufficient balance');
    });

    it('should revert if called by someone which is not the owner', async () => {
      const { token, owner, otherAcc } = await loadFixture(deployToken);
      const transferredAmount = TOTAL_SUPPLY * 0.9;

      await expect(
        token.connect(otherAcc).transfer(owner, otherAcc, transferredAmount)
      ).revertedWithCustomError(token, 'OwnableUnauthorizedAccount');
    });

    it('should emit a Transfer event when the tokens transferred successfully', async () => {
      const { token, owner, otherAcc } = await loadFixture(deployToken);

      const transferredAmount = TOTAL_SUPPLY * 0.9;

      await expect(token.transfer(owner, otherAcc, transferredAmount))
        .to.emit(token, 'Transfer')
        .withArgs(owner.address, otherAcc.address, transferredAmount);
    });
  });

  it('should let owner get all addresses of token holders', async () => {
    const { token, owner, otherAcc } = await loadFixture(deployToken);

    const transferredAmount = TOTAL_SUPPLY * 0.9;
    await token.transfer(owner, otherAcc, transferredAmount);

    const holders = await token.getAllHolders();
    expect([...holders]).to.have.members([owner.address, otherAcc.address]);
  });

  it('should calculate the repay amount with 5% apr', async () => {
    const { token, owner, otherAcc } = await loadFixture(deployToken);

    const transferAmount = 1000;
    await token.transfer(owner, otherAcc, transferAmount);

    const repayAmount = await token.getRepayAmount(otherAcc);
    expect(repayAmount).to.be.equal(1050);
  });
});
