// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.10;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {EnumerableMap} from "@openzeppelin/contracts/utils/structs/EnumerableMap.sol";

contract ProofToken is Ownable {
    using EnumerableMap for EnumerableMap.AddressToUintMap;
    EnumerableMap.AddressToUintMap private balances;

    string public name = "Vitamin meo";
    string public symbol = "MEO";

    uint256 public totalSupply;

    uint256 private apr = 5; // APR is express in percent integer: 5 = 5%

    event Transfer(
        address indexed from,
        address indexed to,
        uint256 amount
    );

    constructor(address _owner, uint256 _totalSupply) Ownable(_owner){
        totalSupply = _totalSupply;
        balances.set(_owner, _totalSupply);
    }

    function transfer(address from, address to, uint256 amount) public onlyOwner {
        require(balances.contains(from),
            "From address does not exists");
        require(balances.get(from) >= amount,
            "Insufficient balance");

        if (balances.contains(to) == false) {
            balances.set(to, 0);
        }

        balances.set(from, balances.get(from) - amount);
        balances.set(to, balances.get(to) + amount);

        emit Transfer(from, to, amount);
    }

    function getBalance(address account) public view returns (uint256) {
        require(balances.contains(account),
            "Account does not exists");

        return balances.get(account);
    }

    function getRepayAmount(address account) public view returns (uint256) {
        return getBalance(account) * (100 + apr) / 100;
    }

    function getAllHolders() public onlyOwner view returns (address[] memory) {
        return balances.keys();
    }

}
