import hre from 'hardhat';
import { expect } from 'chai';
import { loadFixture } from '@nomicfoundation/hardhat-toolbox/network-helpers';

describe('ProofToken', () => {
  const TOTAL_SUPPLY = 1000000;

  async function deployToken() {
    const ProofToken = await hre.ethers.getContractFactory('ProofToken');
    const token = await ProofToken.deploy(TOTAL_SUPPLY);
    const [owner, otherAcc] = await hre.ethers.getSigners();

    return { token, owner, otherAcc };
  }

  describe('Deployment', () => {
    it('should set owner with the deployer address', async () => {
      const { token, owner } = await loadFixture(deployToken);

      expect(await token.owner()).to.equal(owner);
    });

    it('should set supply tokens to owner', async () => {
      const { token, owner } = await loadFixture(deployToken);

      const ownerBalance = await token.connect(owner).getBalance();
      expect(ownerBalance).to.equal(TOTAL_SUPPLY);
    });
  });

  describe('Transfer', () => {
    it('should transfer to target address if balance is sufficient', async () => {
      const { token, owner, otherAcc } = await loadFixture(deployToken);

      const transferredAmount = TOTAL_SUPPLY * 0.9;
      await token.connect(owner).transfer(otherAcc.address, transferredAmount);

      const otherAccBalance = await token.connect(otherAcc).getBalance();
      expect(otherAccBalance).to.equal(transferredAmount);
    });

    it('should revert if balance is insufficient', async () => {
      const { token, owner, otherAcc } = await loadFixture(deployToken);

      const transferredAmount = TOTAL_SUPPLY * 1.1;

      await expect(
        token.connect(owner).transfer(otherAcc.address, transferredAmount)
      ).revertedWith('Insufficient balance');
    });
  });
});
