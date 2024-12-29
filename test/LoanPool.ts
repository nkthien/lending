import hre from "hardhat";
import {loadFixture} from "@nomicfoundation/hardhat-toolbox/network-helpers";
import {expect} from "chai";

describe("LoanPool", () => {
    async function deployLoanPool() {
        const loanPool = await hre.ethers.deployContract("LoanPool");
        const [owner, lender] = await hre.ethers.getSigners();

        return {loanPool, owner, lender}
    }

    it('should allow lenders to lend some amount of ethers', async () => {
        const {loanPool, lender} = await loadFixture(deployLoanPool);

        const lendAmount = 1000
        await loanPool.connect(lender).lend({value: lendAmount})

        const inContractBalance = await loanPool.connect(lender).getBalance()
        expect(inContractBalance).to.equal(lendAmount)

        const poolBalance = await hre.ethers.provider.getBalance(await loanPool.getAddress())
        expect(poolBalance).to.equal(lendAmount)
    });

    it('should allow lenders to reclaim part of the amount that they lent', async () => {
        const {loanPool, lender} = await loadFixture(deployLoanPool);

        const lendAmount = 1000
        await loanPool.connect(lender).lend({value: lendAmount})

        const reclaimAmount = 799
        await loanPool.connect(lender).reclaim(reclaimAmount)

        const remainingBalance = await loanPool.connect(lender).getBalance()
        expect(remainingBalance).to.equal(lendAmount - reclaimAmount)
    })

    it('should revert if lender reclaim more than the amount that they lent', async () => {
        const {loanPool, lender} = await loadFixture(deployLoanPool);
        await loanPool.connect(lender).lend({value: 800})

        await expect(loanPool.reclaim(1000)).to.be.revertedWith(
            "Can not reclaim more than lent amount"
        )
    })
})