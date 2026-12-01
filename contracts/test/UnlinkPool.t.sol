// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {UnlinkPool, IHasher, IVerifier} from "../src/UnlinkPool.sol";
import {Groth16Verifier} from "../src/Verifier.sol";
import {RawDeployer} from "../src/PoolDeployer.sol";

contract Reenter {
    UnlinkPool pool;
    bytes data;
    bool tried;
    bool public blocked;
    constructor(UnlinkPool p) { pool = p; }
    function arm(UnlinkPool p, bytes memory d) external { pool = p; data = d; }
    receive() external payable {
        if (tried) return;
        tried = true;
        (bool ok,) = address(pool).call{value: 0.01 ether}(data);
        blocked = !ok;
    }
}

contract UnlinkPoolTest is Test {
    UnlinkPool pool;
    uint256 constant DENOM = 0.01 ether; // the proof fixture's fee (0.001) is sized for this
    struct Fx { uint256[2] a; uint256[2][2] b; uint256[2] c; uint256[] commitments; uint256 fee; uint256 nullifierHash; address recipient; address relayer; uint256 root; }
    Fx fx;

    function setUp() public {
        bytes memory code = abi.decode(vm.parseJson(vm.readFile("artifacts/poseidon2.json"), ".bytecode"), (bytes));
        pool = new UnlinkPool(IHasher(RawDeployer.deploy(code)), IVerifier(address(new Groth16Verifier())), DENOM);
        vm.deal(address(this), 100 ether);
        string memory j = vm.readFile("artifacts/fixture.json");
        fx.commitments = vm.parseJsonUintArray(j, ".commitments");
        fx.root = vm.parseJsonUint(j, ".root");
        fx.nullifierHash = vm.parseJsonUint(j, ".nullifierHash");
        fx.recipient = vm.parseJsonAddress(j, ".recipient");
        fx.relayer = vm.parseJsonAddress(j, ".relayer");
        fx.fee = vm.parseJsonUint(j, ".fee");
        uint256[] memory a = vm.parseJsonUintArray(j, ".a");
        uint256[] memory c = vm.parseJsonUintArray(j, ".c");
        uint256[] memory b0 = vm.parseJsonUintArray(j, ".b[0]");
        uint256[] memory b1 = vm.parseJsonUintArray(j, ".b[1]");
        fx.a = [a[0], a[1]];
        fx.c = [c[0], c[1]];
        fx.b = [[b0[0], b0[1]], [b1[0], b1[1]]];
    }

    function _all() internal { for (uint256 i; i < fx.commitments.length; i++) pool.deposit{value: DENOM}(fx.commitments[i]); }
    function _w(address payable to, uint256 fee) internal {
        pool.withdraw(fx.a, fx.b, fx.c, fx.root, fx.nullifierHash, to, payable(fx.relayer), fee);
    }

    function test_zeroLeafMatchesJs() public view { assertEq(pool.ZERO_LEAF(), vm.parseUint(vm.readFile("artifacts/zero.txt"))); }
    function test_rootMatchesJsTree() public { _all(); assertEq(pool.getLastRoot(), fx.root); assertTrue(pool.isKnownRoot(fx.root)); }
    function test_depositTakesExactHype() public { pool.deposit{value: DENOM}(fx.commitments[0]); assertEq(address(pool).balance, DENOM); assertEq(pool.nextIndex(), 1); }
    function test_depositWrongAmountReverts() public {
        vm.expectRevert(UnlinkPool.WrongAmount.selector); pool.deposit{value: DENOM - 1}(fx.commitments[0]);
        vm.expectRevert(UnlinkPool.WrongAmount.selector); pool.deposit{value: DENOM + 1}(fx.commitments[0]);
    }
    function test_depositDuplicateReverts() public {
        pool.deposit{value: DENOM}(fx.commitments[0]);
        vm.expectRevert(UnlinkPool.AlreadyDeposited.selector); pool.deposit{value: DENOM}(fx.commitments[0]);
    }
    function test_depositNotFieldReverts() public { uint256 f = pool.FIELD_SIZE(); vm.expectRevert(UnlinkPool.NotField.selector); pool.deposit{value: DENOM}(f); }
    function test_withdrawWithRealProof() public {
        _all();
        _w(payable(fx.recipient), fx.fee);
        assertEq(fx.recipient.balance, DENOM - fx.fee);
        assertEq(fx.relayer.balance, fx.fee);
        assertEq(address(pool).balance, 2 * DENOM);
        assertTrue(pool.isSpent(fx.nullifierHash));
    }
    function test_withdrawTwiceFails() public { _all(); _w(payable(fx.recipient), fx.fee); vm.expectRevert(UnlinkPool.AlreadySpent.selector); _w(payable(fx.recipient), fx.fee); }
    function test_tamperedRecipientFails() public { _all(); vm.expectRevert(UnlinkPool.InvalidProof.selector); _w(payable(address(0xBEEF)), fx.fee); }
    function test_tamperedFeeFails() public { _all(); vm.expectRevert(UnlinkPool.InvalidProof.selector); _w(payable(fx.recipient), fx.fee + 1); }
    function test_feeAboveDenominationFails() public { _all(); vm.expectRevert(UnlinkPool.FeeTooHigh.selector); _w(payable(fx.recipient), DENOM + 1); }
    function test_unknownRootFails() public { pool.deposit{value: DENOM}(fx.commitments[0]); vm.expectRevert(UnlinkPool.UnknownRoot.selector); _w(payable(fx.recipient), fx.fee); }
    function test_reentrantDepositBlocked() public {
        // Recipient at the fixture address re-enters on receive; the guard must stop it.
        _all();
        Reenter r = new Reenter(pool);
        vm.etch(fx.recipient, address(r).code);
        Reenter(payable(fx.recipient)).arm(pool, abi.encodeCall(UnlinkPool.deposit, (123)));
        vm.deal(fx.recipient, 1 ether);
        _w(payable(fx.recipient), fx.fee);
        assertTrue(Reenter(payable(fx.recipient)).blocked());
    }
    function testFuzz_depositAnyCommitment(uint256 cm) public {
        cm = bound(cm, 0, pool.FIELD_SIZE() - 1);
        pool.deposit{value: DENOM}(cm);
        assertTrue(pool.commitments(cm));
    }
}
