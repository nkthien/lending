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
        return new ProofToken(address(this), totalSupply);
    }

    function lend() public payable {
        // transfer value to borrower address...
        proofToken.transfer(address(this), msg.sender, msg.value);
    }

    function getBalance() public view returns (uint256) {
        return proofToken.getBalance(msg.sender);
    }

    function reclaim(uint256 amount) public {
        uint256 lentAmount = proofToken.getBalance(msg.sender);
        require(lentAmount >= amount,
            "Can not reclaim more than lent amount");

        proofToken.transfer(msg.sender, address(this), amount);

        payable(msg.sender).transfer(amount);
    }
}
