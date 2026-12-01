// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @dev Deploys raw EVM bytecode (used for the circomlibjs Poseidon hasher).
library RawDeployer {
    function deploy(bytes memory code) internal returns (address addr) {
        assembly {
            addr := create(0, add(code, 0x20), mload(code))
        }
        require(addr != address(0), "raw deploy failed");
    }
}
