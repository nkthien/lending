import hre from "hardhat";
import {expect} from "chai";

describe("Lending", () => {
    it('should receive deposit value from lenders', async () => {
        const lendingContract = await hre.ethers.deployContract("Lending", [], {})
        const [owner, lender] = await hre.ethers.getSigners();

        const depositValue = 1000
        await lendingContract.connect(lender).deposit({value: depositValue})

        const inContractValue = await lendingContract.connect(lender).getBalance()
        expect(depositValue).to.equal(inContractValue)
    });
})