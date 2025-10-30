// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

/**
 * @title Voting
 * @dev A simple smart contract for casting and tallying votes.
 */
contract Voting {
    // Mapping from candidate name (bytes32) to their vote count.
    mapping(bytes32 => uint256) public votesReceived;

    // Mapping to track which addresses have already voted to prevent double voting.
    mapping(address => bool) public voters;

    // A list of all valid candidates.
    bytes32[] public candidateList;

    // Add event declaration at contract level
    event VoteCast(address indexed voter, bytes32 indexed candidate);
    event VoteError(address indexed voter, bytes32 indexed candidate, string reason);

    /**
     * @dev The constructor initializes the contract with a list of candidate names.
     * @param candidateNames An array of candidate names in bytes32 format.
     */
    constructor(bytes32[] memory candidateNames) {
        candidateList = candidateNames;
    }

    /**
     * @dev Allows a user to cast a vote for a specified candidate.
     * Checks if the user has already voted and if the candidate is valid.
     * @param candidate The name of the candidate to vote for.
     */
    function voteForCandidate(bytes32 candidate) public {
        if(voters[msg.sender]) {
            emit VoteError(msg.sender, candidate, "Already voted");
            revert("You have already cast your vote.");
        }
        if(!validCandidate(candidate)) {
            emit VoteError(msg.sender, candidate, "Invalid candidate");
            revert("This is not a valid candidate.");
        }

        voters[msg.sender] = true;
        votesReceived[candidate]++;
        emit VoteCast(msg.sender, candidate);
    }

    /**
     * @dev A view function to check if a candidate is on the official list.
     * @param candidate The candidate name to check.
     * @return A boolean indicating if the candidate is valid.
     */
    function validCandidate(bytes32 candidate) view public returns (bool) {
        for (uint i = 0; i < candidateList.length; i++) {
            if (candidateList[i] == candidate) {
                return true;
            }
        }
        return false;
    }

    /**
     * @dev A view function to get the total number of votes for a candidate.
     * @param candidate The candidate name to query.
     * @return The total vote count for the given candidate.
     */
    function totalVotesFor(bytes32 candidate) view public returns (uint256) {
        require(validCandidate(candidate), "Invalid candidate to query votes for.");
        return votesReceived[candidate];
    }

    /**
     * @dev Returns the number of candidates
     * @return The length of the candidate list
     */
    function getCandidateCount() public view returns (uint) {
        return candidateList.length;
    }

    /**
     * @dev Returns the full list of candidates
     * @return The array of candidate names
     */
    function getAllCandidates() public view returns (bytes32[] memory) {
        return candidateList;
    }
}