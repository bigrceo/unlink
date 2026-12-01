// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {UnlinkPool, IHasher, IVerifier} from "../src/UnlinkPool.sol";
import {Groth16Verifier} from "../src/Verifier.sol";
import {RawDeployer} from "../src/PoolDeployer.sol";

/// Poseidon hasher + Groth16 verifier + three native HYPE pools (1 / 10 / 100) on Elysium (99901).
/// Usage: forge script script/Deploy.s.sol --rpc-url elysium --private-key $PRIVATE_KEY --broadcast
contract Deploy is Script {
    function run() external {
        require(block.chainid == 99901 || block.chainid == 31337, "Elysium or local anvil only");
        vm.startBroadcast();
        // Reuse an already-deployed hasher/verifier of the same circuit if given (saves gas), else deploy them.
        IHasher hasher = IHasher(vm.envOr("HASHER", address(0)));
        IVerifier verifier = IVerifier(vm.envOr("VERIFIER", address(0)));
        if (address(hasher) == address(0)) {
            bytes memory code = abi.decode(vm.parseJson(vm.readFile("artifacts/poseidon2.json"), ".bytecode"), (bytes));
            hasher = IHasher(RawDeployer.deploy(code));
        }
        if (address(verifier) == address(0)) verifier = IVerifier(address(new Groth16Verifier()));
        uint256[3] memory d = [uint256(1 ether), 10 ether, 100 ether];
        for (uint256 i = 0; i < 3; i++) {
            console.log("pool HYPE", d[i] / 1e18, address(new UnlinkPool(hasher, verifier, d[i])));
        }
        vm.stopBroadcast();
        console.log("hasher", address(hasher));
        console.log("verifier", address(verifier));
    }
}
