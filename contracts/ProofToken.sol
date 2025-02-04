// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.10;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {EnumerableMap} from "@openzeppelin/contracts/utils/structs/EnumerableMap.sol";
import {EnumerableSet} from "@openzeppelin/contracts/utils/structs/EnumerableSet.sol";

contract ProofToken is Ownable {
    struct AssetValue {
        uint256 balance;
        uint256 startTime;
    }

    using EnumerableSet for EnumerableSet.AddressSet;
    EnumerableSet.AddressSet private _holders;
    mapping(address => AssetValue) private _assets;

    string public name = "Vitamin meo";
    string public symbol = "MEO";

    uint256 public totalSupply;

    uint256 private apr = 5; // APR is express in percent integer: 5 = 5%

    event Transfer(
        address indexed from,
        address indexed to,
        uint256 amount
    );

    constructor(address _owner, uint256 _totalSupply) Ownable(_owner) {
        totalSupply = _totalSupply;
        _holders.add(_owner);
        _assets[_owner].balance = _totalSupply;
    }

    function transfer(address from, address to, uint256 amount) public onlyOwner {
        require(_holders.contains(from),
            "From address does not exists");
        require(_assets[from].balance >= amount,
            "Insufficient balance");

        if (_holders.contains(to) == false) {
            _holders.add(to);
        }

        _assets[from].balance -= amount;
        _assets[to].balance += amount; // TODO: what about startTime?

        emit Transfer(from, to, amount);
    }

    function getBalance(address account) public view returns (uint256) {
        require(_holders.contains(account),
            "Account does not exists");

        return _assets[account].balance;
    }

    function getRepayAmount(address account) public view returns (uint256) {
        return getBalance(account) * (100 + apr) / 100;
    }

    function getAllHolders() public onlyOwner view returns (address[] memory) {
        return _holders.values();
    }

}
