// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract LoanPool {
    mapping(address => uint256) public lenderBalances;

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
