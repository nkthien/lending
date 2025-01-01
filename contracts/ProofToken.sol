// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.10;

contract ProofToken {
    string public name = "Vitamin meo";
    string public symbol = "MEO";

    uint256 public totalSupply;
    address public owner;

    mapping(address => uint256) public balances;

    constructor(uint256 _totalSupply){
        totalSupply = _totalSupply;
        owner = msg.sender;
        balances[owner] = totalSupply;
    }

    function transfer(address from, address to, uint256 amount) public {
        require(balances[from] >= amount,
            "Insufficient balance");

        balances[from] -= amount;
        balances[to] += amount;
    }

    function getBalance(address account) public view returns (uint256) {
        return balances[account];
    }
}
