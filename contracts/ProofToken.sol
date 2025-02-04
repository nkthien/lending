// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.10;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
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

    uint256 public constant precision = 10000;
    uint256 public constant aprInPercent = 500; // TODO: init APR correctly, has to scaled accordingly to precision

    event Transfer(
        address indexed to,
        uint256 amount
    );

    constructor(address _owner, uint256 _totalSupply) Ownable(_owner) {
        totalSupply = _totalSupply;
        _holders.add(_owner);
        _assets[_owner].balance = _totalSupply;
    }

    function transfer(address to, uint256 amount) public onlyOwner {
        require(!_holders.contains(to),
            "Target address already hold an asset");
        require(_assets[owner()].balance >= amount,
            "Insufficient balance");

        _holders.add(to);
        _assets[owner()].balance -= amount;
        _assets[to].balance += amount;
        _assets[to].startTime = block.timestamp;

        emit Transfer(to, amount);
    }

    function getBalance(address account) public view returns (uint256) {
        require(_holders.contains(account),
            "Account does not exists");

        return _assets[account].balance;
    }

    function getRepayAmount(address account) public view returns (uint256) {
        uint256 holdAmount = getBalance(account);
        uint256 timeRatio = (block.timestamp - _assets[account].startTime) * precision / 31536000;
        uint256 interestInPercent = precision * precision + (aprInPercent * timeRatio);

        return holdAmount * interestInPercent / (precision * precision);
    }

    function getAllHolders() public onlyOwner view returns (address[] memory) {
        return _holders.values();
    }

}
