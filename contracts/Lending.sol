// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract Lending {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    function getBalance() public view returns (uint256) {
        return balances[msg.sender];
    }

    function withdraw(uint256 withdrawalAmount) public {
        require(balances[msg.sender] >= withdrawalAmount,
            "Can not withdraw more than deposited balance.");

        balances[msg.sender] -= withdrawalAmount;

        payable(msg.sender).transfer(withdrawalAmount);
    }
}
