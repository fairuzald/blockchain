// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title Allowlist
 * Contract to manage members allowed to access exclusive newsletter
 * @notice Only owner can add/remove members from the allowlist
 * @author Moh Fairuz Alauddin Yahya
 */
contract Allowlist {
    
    // State Variables
    address private owner;
    mapping(address => bool) private allowlist;
    
    // Events
    event MemberAdded(address indexed member, uint256 timestamp);
    event MemberRemoved(address indexed member, uint256 timestamp);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    
    // Modifier for access control
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    /**
     * Sets deployer as the contract owner
     */
    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), owner);
    }
    
    /**
     * Adds an address to the allowlist
     * @param _member Address to be added
     */
    function add(address _member) external onlyOwner {
        // Checks
        require(_member != address(0), "Invalid address");
        require(!allowlist[_member], "Member already exists");
        
        // Effects
        allowlist[_member] = true;
        
        // Interactions
        emit MemberAdded(_member, block.timestamp);
    }
    
    /**
     * Removes an address from the allowlist
     * @param _member Address to be removed
     */
    function remove(address _member) external onlyOwner {
        // Checks
        require(_member != address(0), "Invalid address");
        require(allowlist[_member], "Member does not exist");
        
        // Effects
        allowlist[_member] = false;
        
        // Interactions
        emit MemberRemoved(_member, block.timestamp);
    }
    
    /**
     * Checks if an address is in the allowlist
     * @param _member Address to check
     */
    function isAllowed(address _member) external view returns (bool) {
        return allowlist[_member];
    }
    
    /**
     * Returns the current owner address
     * @return address Current owner of the contract
     */
    function getOwner() external view returns (address) {
        return owner;
    }
    
    /**
     * Transfers ownership to a new address
     * @param _newOwner Address of the new owner
     */
    function transferOwnership(address _newOwner) external onlyOwner {
        // Checks
        require(_newOwner != address(0), "Invalid new owner address");
        require(_newOwner != owner, "New owner is the same as current owner");
        
        // Effects
        address oldOwner = owner;
        owner = _newOwner;
        
        // Interactions
        emit OwnershipTransferred(oldOwner, _newOwner);
    }
}