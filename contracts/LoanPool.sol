// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import {ProofToken} from "./ProofToken.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract LoanPool is Ownable {
    ProofToken private proofToken;

    constructor() Ownable(_msgSender()) {
        uint256 TOTAL_SUPPLY = 1000000;
        proofToken = createProofToken(TOTAL_SUPPLY);
    }

    function createProofToken(uint256 totalSupply) private returns (ProofToken) {
        return new ProofToken(address(this), totalSupply);
    }

    function lend() public payable {
        // transfer value to borrower address...
        proofToken.transfer(address(this), _msgSender(), msg.value);
    }

    function getBalance() public view returns (uint256) {
        return proofToken.getBalance(_msgSender());
    }

    function reclaim(uint256 amount) public {
        uint256 lentAmount = proofToken.getBalance(_msgSender());
        require(lentAmount >= amount,
            "Can not reclaim more than lent amount");

        proofToken.transfer(_msgSender(), address(this), amount);

        payable(_msgSender()).transfer(amount);
    }
}
