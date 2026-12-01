// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Poseidon(2) hasher deployed from circomlibjs bytecode.
interface IHasher {
    function poseidon(uint256[2] calldata inputs) external pure returns (uint256);
}

interface IVerifier {
    function verifyProof(
        uint256[2] calldata a,
        uint256[2][2] calldata b,
        uint256[2] calldata c,
        uint256[5] calldata input
    ) external view returns (bool);
}

/// @title UnlinkPool — fixed-size native HYPE privacy pool on Elysium.
/// @notice Deposit exactly `denomination` HYPE with a commitment = Poseidon(nullifier, secret).
///         Withdraw by proving in zero knowledge that you know one leaf of the Merkle tree,
///         revealing only its nullifier hash. Nothing on-chain links the deposit to the withdrawal.
///         Every deposit in a pool is the same size, so every deposit looks like every other one.
/// @dev No owner, no admin, no upgrade, no pause. Funds can only leave with a valid proof.
contract UnlinkPool {
    uint256 public constant FIELD_SIZE =
        21888242871839275222246405745257275088548364400416034343698204186575808495617;
    uint32 public constant LEVELS = 20;
    uint32 public constant ROOT_HISTORY_SIZE = 100;
    /// @dev keccak256("quantmask") % FIELD_SIZE, the empty-leaf value the circuit was built with.
    uint256 public constant ZERO_LEAF = uint256(keccak256("quantmask")) % FIELD_SIZE;

    IHasher public immutable hasher;
    IVerifier public immutable verifier;
    uint256 public immutable denomination;

    mapping(uint256 => uint256) public filledSubtrees;
    mapping(uint256 => uint256) public roots;
    uint32 public currentRootIndex;
    uint32 public nextIndex;

    mapping(uint256 => bool) public nullifierHashes;
    mapping(uint256 => bool) public commitments;
    mapping(uint256 => uint256) private _zeros;
    uint256 private _lock = 1;

    event Deposit(uint256 indexed commitment, uint32 leafIndex, uint256 timestamp);
    event Withdrawal(address to, uint256 nullifierHash, address indexed relayer, uint256 fee);

    error WrongAmount();
    error AlreadyDeposited();
    error TreeFull();
    error UnknownRoot();
    error AlreadySpent();
    error FeeTooHigh();
    error InvalidProof();
    error NotField();
    error TransferFailed();
    error Reentrancy();

    modifier nonReentrant() {
        if (_lock != 1) revert Reentrancy();
        _lock = 2;
        _;
        _lock = 1;
    }

    constructor(IHasher _hasher, IVerifier _verifier, uint256 _denomination) {
        require(_denomination > 0, "denomination");
        hasher = _hasher;
        verifier = _verifier;
        denomination = _denomination;
        uint256 z = ZERO_LEAF;
        for (uint32 i = 0; i < LEVELS; i++) {
            filledSubtrees[i] = z;
            _zeros[i] = z;
            z = _hashPair(z, z);
        }
        roots[0] = z;
    }

    /// @notice Unlink step 1: send exactly `denomination` HYPE with your commitment.
    function deposit(uint256 commitment) external payable nonReentrant {
        if (msg.value != denomination) revert WrongAmount();
        if (commitment >= FIELD_SIZE) revert NotField();
        if (commitments[commitment]) revert AlreadyDeposited();
        commitments[commitment] = true;
        uint32 index = _insert(commitment);
        emit Deposit(commitment, index, block.timestamp);
    }

    /// @notice Unlink step 2: withdraw to a fresh address with a zero-knowledge proof.
    /// @param relayer receives `fee` for paying the gas, so the fresh address needs no HYPE.
    function withdraw(
        uint256[2] calldata a,
        uint256[2][2] calldata b,
        uint256[2] calldata c,
        uint256 root,
        uint256 nullifierHash,
        address payable recipient,
        address payable relayer,
        uint256 fee
    ) external nonReentrant {
        if (fee > denomination) revert FeeTooHigh();
        if (nullifierHashes[nullifierHash]) revert AlreadySpent();
        if (!isKnownRoot(root)) revert UnknownRoot();
        if (
            !verifier.verifyProof(
                a, b, c, [root, nullifierHash, uint256(uint160(address(recipient))), uint256(uint160(address(relayer))), fee]
            )
        ) revert InvalidProof();

        nullifierHashes[nullifierHash] = true;
        (bool ok,) = recipient.call{value: denomination - fee}("");
        if (!ok) revert TransferFailed();
        if (fee > 0) {
            (ok,) = relayer.call{value: fee}("");
            if (!ok) revert TransferFailed();
        }
        emit Withdrawal(recipient, nullifierHash, relayer, fee);
    }

    function isKnownRoot(uint256 root) public view returns (bool) {
        if (root == 0) return false;
        uint32 i = currentRootIndex;
        do {
            if (roots[i] == root) return true;
            if (i == 0) i = ROOT_HISTORY_SIZE;
            i--;
        } while (i != currentRootIndex);
        return false;
    }

    function getLastRoot() external view returns (uint256) {
        return roots[currentRootIndex];
    }

    function isSpent(uint256 nullifierHash) external view returns (bool) {
        return nullifierHashes[nullifierHash];
    }

    function zeroAt(uint32 i) external view returns (uint256) {
        return _zeros[i];
    }

    function _hashPair(uint256 l, uint256 r) internal view returns (uint256) {
        return hasher.poseidon([l, r]);
    }

    function _insert(uint256 leaf) internal returns (uint32 index) {
        index = nextIndex;
        if (index == uint32(2) ** LEVELS) revert TreeFull();
        uint32 cur = index;
        uint256 h = leaf;
        uint256 left;
        uint256 right;
        for (uint32 i = 0; i < LEVELS; i++) {
            if (cur % 2 == 0) {
                left = h;
                right = _zeros[i];
                filledSubtrees[i] = h;
            } else {
                left = filledSubtrees[i];
                right = h;
            }
            h = _hashPair(left, right);
            cur /= 2;
        }
        uint32 newRootIndex = (currentRootIndex + 1) % ROOT_HISTORY_SIZE;
        currentRootIndex = newRootIndex;
        roots[newRootIndex] = h;
        nextIndex = index + 1;
    }
}
