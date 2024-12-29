import hre from "hardhat";
import {expect} from "chai";
import {Lending} from "../typechain-types";
import {loadFixture} from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe("Lending", async () => {
    async function deployContractFixture() {
        const lendingContract = await hre.ethers.deployContract("Lending", [], {});
        const [owner, lender] = await hre.ethers.getSigners();

        return {lendingContract, owner, lender}
    }

    it('should receive deposit value from lenders', async () => {
        const {lendingContract, lender} = await loadFixture(deployContractFixture);

        const depositValue = 1000
        await lendingContract.connect(lender).deposit({value: depositValue})

        const inContractValue = await lendingContract.connect(lender).getBalance()
        expect(depositValue).to.equal(inContractValue)
    });

    it('should be able to let lender withdraw valid amount', async () => {
        const {lendingContract, lender} = await loadFixture(deployContractFixture);

        const depositValue = 1000
        await lendingContract.connect(lender).deposit({value: depositValue})

        const withdrawalValue = 799
        await lendingContract.connect(lender).withdraw(withdrawalValue)

        const remainingBalance = await lendingContract.connect(lender).getBalance()
        expect(remainingBalance).to.equal(depositValue - withdrawalValue)
    })
})