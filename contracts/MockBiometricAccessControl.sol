// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title MockBiometricAccessControl
 * @notice Mock implementation of privacy-preserving biometric access control for Sepolia deployment
 * @dev This contract simulates FHE operations for demonstration purposes on public testnet
 * WARNING: This is a MOCK contract. Real biometric data should NEVER be stored on-chain.
 * This is for demonstration purposes only to show how the FHE version would work.
 */
contract MockBiometricAccessControl {
    // Structure to store "encrypted" biometric templates (simulated)
    struct BiometricTemplate {
        uint64 feature1;
        uint64 feature2;
        uint64 feature3;
        uint64 feature4;
        bool isRegistered;
        uint256 registrationTime;
    }

    // Structure for access policies
    struct AccessPolicy {
        string name;
        uint64 threshold;
        bool isActive;
        uint256 createdAt;
    }

    // Mapping from user address to their biometric template
    mapping(address => BiometricTemplate) private biometricTemplates;

    // Mapping from policy ID to AccessPolicy
    mapping(uint256 => AccessPolicy) public accessPolicies;
    
    // User to policy assignment
    mapping(address => uint256) public userPolicies;

    // Access logs
    mapping(address => mapping(uint256 => bool)) public accessAttempts;
    mapping(address => uint256) public attemptCounts;

    // Admin management
    address public owner;
    mapping(address => bool) public admins;

    // Policy counter
    uint256 public policyCounter;

    // Events
    event BiometricRegistered(address indexed user, uint256 timestamp);
    event BiometricUpdated(address indexed user, uint256 timestamp);
    event AccessRequested(address indexed user, uint256 attemptId, uint256 timestamp);
    event AccessGranted(address indexed user, uint256 timestamp);
    event AccessDenied(address indexed user, uint256 timestamp);
    event PolicyCreated(uint256 indexed policyId, string name);
    event PolicyAssigned(address indexed user, uint256 indexed policyId);
    event AdminAdded(address indexed admin);
    event AdminRemoved(address indexed admin);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyAdmin() {
        require(admins[msg.sender] || msg.sender == owner, "Only admins can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
        admins[msg.sender] = true;
        
        // Create default policy with standard threshold
        policyCounter = 0;
        _createDefaultPolicy();
    }

    /**
     * @notice Register a new biometric template for the caller
     * @dev In production with FHE, these would be encrypted values
     */
    function registerBiometric(
        uint64 feature1,
        uint64 feature2,
        uint64 feature3,
        uint64 feature4
    ) external {
        require(!biometricTemplates[msg.sender].isRegistered, "Biometric already registered");

        biometricTemplates[msg.sender] = BiometricTemplate({
            feature1: feature1,
            feature2: feature2,
            feature3: feature3,
            feature4: feature4,
            isRegistered: true,
            registrationTime: block.timestamp
        });

        // Assign default policy if no policy assigned
        if (userPolicies[msg.sender] == 0) {
            userPolicies[msg.sender] = 0; // Default policy ID
        }

        emit BiometricRegistered(msg.sender, block.timestamp);
    }

    /**
     * @notice Update existing biometric template
     */
    function updateBiometric(
        uint64 feature1,
        uint64 feature2,
        uint64 feature3,
        uint64 feature4
    ) external {
        require(biometricTemplates[msg.sender].isRegistered, "Biometric not registered");

        biometricTemplates[msg.sender].feature1 = feature1;
        biometricTemplates[msg.sender].feature2 = feature2;
        biometricTemplates[msg.sender].feature3 = feature3;
        biometricTemplates[msg.sender].feature4 = feature4;

        emit BiometricUpdated(msg.sender, block.timestamp);
    }

    /**
     * @notice Request access by providing biometric data for verification
     * @dev In production with FHE, comparison would happen on encrypted data
     * @return attemptId The ID of this access attempt
     * @return granted Whether access was granted
     */
    function requestAccess(
        uint64 feature1,
        uint64 feature2,
        uint64 feature3,
        uint64 feature4
    ) external returns (uint256 attemptId, bool granted) {
        require(biometricTemplates[msg.sender].isRegistered, "Biometric not registered");

        BiometricTemplate storage template = biometricTemplates[msg.sender];

        // Calculate differences (similarity score)
        uint64 diff1 = computeDifference(template.feature1, feature1);
        uint64 diff2 = computeDifference(template.feature2, feature2);
        uint64 diff3 = computeDifference(template.feature3, feature3);
        uint64 diff4 = computeDifference(template.feature4, feature4);

        // Sum up the differences
        uint64 totalDiff = diff1 + diff2 + diff3 + diff4;

        // Get user's policy threshold
        uint256 policyId = userPolicies[msg.sender];
        uint64 threshold = accessPolicies[policyId].threshold;

        // Check if total difference is below threshold
        granted = totalDiff <= threshold;

        // Store the access attempt result
        attemptId = attemptCounts[msg.sender]++;
        accessAttempts[msg.sender][attemptId] = granted;

        emit AccessRequested(msg.sender, attemptId, block.timestamp);
        
        if (granted) {
            emit AccessGranted(msg.sender, block.timestamp);
        } else {
            emit AccessDenied(msg.sender, block.timestamp);
        }

        return (attemptId, granted);
    }

    /**
     * @notice Compute absolute difference between two values
     */
    function computeDifference(uint64 a, uint64 b) private pure returns (uint64) {
        if (a > b) {
            return a - b;
        } else {
            return b - a;
        }
    }

    /**
     * @notice Check if user is registered
     */
    function isRegistered(address user) external view returns (bool) {
        return biometricTemplates[user].isRegistered;
    }

    /**
     * @notice Get user's registration time
     */
    function getRegistrationTime(address user) external view returns (uint256) {
        require(biometricTemplates[user].isRegistered, "User not registered");
        return biometricTemplates[user].registrationTime;
    }

    /**
     * @notice Create a new access policy (admin only)
     */
    function createAccessPolicy(
        string memory name,
        uint64 threshold
    ) external onlyAdmin returns (uint256 policyId) {
        policyId = ++policyCounter;
        
        accessPolicies[policyId] = AccessPolicy({
            name: name,
            threshold: threshold,
            isActive: true,
            createdAt: block.timestamp
        });

        emit PolicyCreated(policyId, name);
        return policyId;
    }

    /**
     * @notice Create default policy with standard threshold
     */
    function _createDefaultPolicy() private {
        // Default threshold: allows moderate matching tolerance
        accessPolicies[0] = AccessPolicy({
            name: "Standard Access",
            threshold: 1000,
            isActive: true,
            createdAt: block.timestamp
        });

        emit PolicyCreated(0, "Standard Access");
    }

    /**
     * @notice Assign a policy to a user (admin only)
     */
    function assignPolicy(address user, uint256 policyId) external onlyAdmin {
        require(accessPolicies[policyId].isActive, "Policy is not active");
        userPolicies[user] = policyId;
        emit PolicyAssigned(user, policyId);
    }

    /**
     * @notice Add a new admin (owner only)
     */
    function addAdmin(address admin) external onlyOwner {
        admins[admin] = true;
        emit AdminAdded(admin);
    }

    /**
     * @notice Remove an admin (owner only)
     */
    function removeAdmin(address admin) external onlyOwner {
        require(admin != owner, "Cannot remove owner");
        admins[admin] = false;
        emit AdminRemoved(admin);
    }

    /**
     * @notice Get access attempt result
     */
    function getAccessResult(uint256 attemptId) external view returns (bool) {
        require(attemptId < attemptCounts[msg.sender], "Invalid attempt ID");
        return accessAttempts[msg.sender][attemptId];
    }

    /**
     * @notice Get total number of access attempts for caller
     */
    function getAttemptCount() external view returns (uint256) {
        return attemptCounts[msg.sender];
    }

    /**
     * @notice Get user's assigned policy ID
     */
    function getUserPolicy(address user) external view returns (uint256) {
        return userPolicies[user];
    }

    /**
     * @notice Deactivate a policy (admin only)
     */
    function deactivatePolicy(uint256 policyId) external onlyAdmin {
        require(policyId != 0, "Cannot deactivate default policy");
        accessPolicies[policyId].isActive = false;
    }

    /**
     * @notice Activate a policy (admin only)
     */
    function activatePolicy(uint256 policyId) external onlyAdmin {
        accessPolicies[policyId].isActive = true;
    }
}

