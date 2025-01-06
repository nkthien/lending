// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import {ProofToken} from "./ProofToken.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {console} from "hardhat/console.sol";

contract LoanPool is Ownable {
    ProofToken private _proofToken;

    constructor() Ownable(_msgSender()) {
        uint256 TOTAL_SUPPLY = 1000000;
        _proofToken = _createProofToken(TOTAL_SUPPLY);
    }

    function _createProofToken(uint256 totalSupply) private returns (ProofToken) {
        return new ProofToken(_poolAddress(), totalSupply);
    }

    function lend() public payable {
        // transfer value to borrower address...
        console.log("::lend:", _msgSender(), msg.value);

        _proofToken.transfer(_poolAddress(), _msgSender(), msg.value);
    }

    function getBalance() public view returns (uint256) {
        return _proofToken.getBalance(_msgSender());
    }

    function repay() public onlyOwner {
        address[] memory holders = _proofToken.getAllHolders();

        for (uint256 i = 0; i < holders.length; i++) {
            if (holders[i] == _poolAddress()) {
                continue;
            }

            uint256 repayAmount = _proofToken.getBalance(holders[i]);
            console.log("::repay:", i, holders[i], repayAmount);
            payable(holders[i]).transfer(repayAmount);
        }
    }

    function reclaim(uint256 amount) public {
        uint256 lentAmount = _proofToken.getBalance(_msgSender());
        require(lentAmount >= amount,
            "Can not reclaim more than lent amount");

        _proofToken.transfer(_msgSender(), _poolAddress(), amount);

        payable(_msgSender()).transfer(amount);
    }

    function _poolAddress() private view returns (address) {
        return address(this);
    }
}
