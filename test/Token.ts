import hre from "hardhat";
import {expect} from "chai";
import {loadFixture} from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe('Token', () => {

    async function deployToken() {
        const token = await hre.ethers.deployContract("Token");
        const [owner] = await hre.ethers.getSigners()

        return {token, owner}
    }

    describe("Deployment", () => {
        it("should set owner to the deployed address", async () => {
            const {token, owner} = await loadFixture(deployToken)

            expect(await token.owner()).to.equal(owner)
        })

        it("should set supply tokens to owner", async () => {
            const {token, owner} = await loadFixture(deployToken)

            const ownerBalance = await token.connect(owner).getBalance()
            expect(ownerBalance).to.equal(1000000)
        })
    })
})