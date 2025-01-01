// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import {ProofToken} from "./ProofToken.sol";

contract LoanPool {
    address public owner;
    ProofToken private proofToken;

    constructor() {
        owner = msg.sender;
        uint256 TOTAL_SUPPLY = 1000000;
        proofToken = createProofToken(TOTAL_SUPPLY);
    }

    function createProofToken(uint256 totalSupply) private returns (ProofToken) {
        return new ProofToken(totalSupply);
    }

    function lend() public payable {
        proofToken.transfer(msg.sender, msg.value);
    }

    function getBalance() public view returns (uint256) {
        return proofToken.getBalance(); // TODO: input an address
    }

    function reclaim(uint256 amount) public {
        uint256 lentAmount = proofToken.getBalance();
        require(lentAmount >= amount,
            "Can not reclaim more than lent amount");

        proofToken.transfer(owner, amount); // TODO: add from

        payable(msg.sender).transfer(amount);
    }
}
