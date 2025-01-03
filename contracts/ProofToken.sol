// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.10;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract ProofToken is Ownable {
    string public name = "Vitamin meo";
    string public symbol = "MEO";

    uint256 public totalSupply;

    mapping(address => uint256) public balances;

    constructor(address _initialOwner, uint256 _totalSupply) Ownable(_initialOwner){
        totalSupply = _totalSupply;
        balances[_initialOwner] = totalSupply;
    }

    function transfer(address from, address to, uint256 amount) public onlyOwner {
        require(balances[from] >= amount,
            "Insufficient balance");

        balances[from] -= amount;
        balances[to] += amount;
    }

    function getBalance(address account) public view returns (uint256) {
        return balances[account];
    }
}
