import hre from "hardhat";
import {loadFixture} from "@nomicfoundation/hardhat-toolbox/network-helpers";
import {expect} from "chai";

describe("Lending", async () => {
    async function deployContractFixture() {
        const contract = await hre.ethers.deployContract("Lending");
        const [owner, lender] = await hre.ethers.getSigners();

        return {contract, owner, lender}
    }

    it('should receive deposit value from lenders', async () => {
        const {contract, lender} = await loadFixture(deployContractFixture);

        const depositValue = 1000
        await contract.connect(lender).deposit({value: depositValue})

        const inContractBalance = await contract.connect(lender).getBalance()
        expect(inContractBalance).to.equal(depositValue)
    });

    it('should be able to let lender withdraw valid amount', async () => {
        const {contract, lender} = await loadFixture(deployContractFixture);

        const depositValue = 1000
        await contract.connect(lender).deposit({value: depositValue})

        const withdrawalValue = 799
        await contract.connect(lender).withdraw(withdrawalValue)

        const remainingBalance = await contract.connect(lender).getBalance()
        expect(remainingBalance).to.equal(depositValue - withdrawalValue)
    })
})