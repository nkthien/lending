// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import {ProofToken} from "./ProofToken.sol";

contract LoanPool {
    mapping(address => uint256) public lenderBalances;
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
        lenderBalances[msg.sender] += msg.value;
    }

    function getBalance() public view returns (uint256) {
        return lenderBalances[msg.sender];
    }

    function reclaim(uint256 amount) public {
        require(lenderBalances[msg.sender] >= amount,
            "Can not reclaim more than lent amount");

        lenderBalances[msg.sender] -= amount;

        payable(msg.sender).transfer(amount);
    }
}
