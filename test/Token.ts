import hre from "hardhat";
import {expect} from "chai";
import {loadFixture} from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe('Token', () => {

    const TOTAL_SUPPLY = 1000000

    async function deployToken() {
        const Token = await hre.ethers.getContractFactory("Token");
        const token = await Token.deploy(TOTAL_SUPPLY);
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
            expect(ownerBalance).to.equal(TOTAL_SUPPLY)
        })
    })
})