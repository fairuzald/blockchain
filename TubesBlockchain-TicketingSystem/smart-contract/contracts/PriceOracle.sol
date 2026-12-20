pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "./Errors.sol";

contract PriceOracle is AccessControl {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    address public oracleSigner;
    uint256 public constant MAX_TAX_AGE = 1 hours;

    event OracleSignerUpdated(address indexed oldSigner, address indexed newSigner);

    constructor(address _oracleSigner) {
        require(_oracleSigner != address(0), "Invalid oracle signer");

        oracleSigner = _oracleSigner;

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    function verifyTaxData(
        uint256 taxRate,
        string memory region,
        uint256 timestamp,
        bytes memory signature
    ) public view returns (bool) {
        if (block.timestamp - timestamp > MAX_TAX_AGE) revert DataExpired();

        bytes32 messageHash = keccak256(abi.encodePacked(taxRate, region, timestamp));
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash)
        );

        address recoveredSigner = recoverSigner(ethSignedMessageHash, signature);

        return recoveredSigner == oracleSigner;
    }

    function updateOracleSigner(address newSigner) external onlyRole(ADMIN_ROLE) {
        require(newSigner != address(0), "Invalid signer address");

        address oldSigner = oracleSigner;
        oracleSigner = newSigner;

        emit OracleSignerUpdated(oldSigner, newSigner);
    }

    function recoverSigner(bytes32 ethSignedMessageHash, bytes memory signature)
        internal
        pure
        returns (address)
    {
        (bytes32 r, bytes32 s, uint8 v) = splitSignature(signature);
        return ecrecover(ethSignedMessageHash, v, r, s);
    }

    function splitSignature(bytes memory sig)
        internal
        pure
        returns (bytes32 r, bytes32 s, uint8 v)
    {
        if (sig.length != 65) revert InvalidSignatureLength();

        assembly {
            r := mload(add(sig, 32))
            s := mload(add(sig, 64))
            v := byte(0, mload(add(sig, 96)))
        }
    }
}
