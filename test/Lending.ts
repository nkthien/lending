import hre from "hardhat";
import {expect} from "chai";
import {Lending} from "../typechain-types";

describe("Lending", async () => {
    const depositValue = 1000
    let lendingContract: Lending;
    let contractOwner: any;
    let lender: any;


    it('should receive deposit value from lenders', async () => {
        lendingContract = await hre.ethers.deployContract("Lending", [], {});
        [contractOwner, lender] = await hre.ethers.getSigners();

        await lendingContract.connect(lender).deposit({value: depositValue})

        const inContractValue = await lendingContract.connect(lender).getBalance()
        expect(depositValue).to.equal(inContractValue)
    });

    it('should be able to let lender withdraw valid amount', async () => {
        const withdrawalValue = 799
        await lendingContract.connect(lender).withdraw(withdrawalValue)

        const remainingBalance = await lendingContract.connect(lender).getBalance()
        expect(remainingBalance).to.equal(depositValue - withdrawalValue)
    })
})