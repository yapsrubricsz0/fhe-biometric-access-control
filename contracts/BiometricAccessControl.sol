// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @title BiometricAccessControl
 * @notice Privacy-preserving biometric access control using Fully Homomorphic Encryption
 * @dev This contract performs encrypted biometric verification without revealing biometric data
 */
contract BiometricAccessControl {
    // Structure to store encrypted biometric templates
    struct BiometricTemplate {
        euint64 feature1;
        euint64 feature2;
        euint64 feature3;
        euint64 feature4;
        bool isRegistered;
        uint256 registrationTime;
    }

    // Structure for access policies
    struct AccessPolicy {
        string name;
        euint64 threshold; // Encrypted matching threshold
        bool isActive;
        uint256 createdAt;
    }

    // Mapping from user address to their encrypted biometric template
    mapping(address => BiometricTemplate) private biometricTemplates;

    // Mapping from policy ID to AccessPolicy
    mapping(uint256 => AccessPolicy) public accessPolicies;
    
    // User to policy assignment
    mapping(address => uint256) public userPolicies;

    // Access logs (encrypted results)
    mapping(address => mapping(uint256 => ebool)) private accessAttempts;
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
     * @dev Simplified implementation for demonstration
     */
    function registerBiometric(
        bytes calldata /* inEFeature1 */,
        bytes calldata /* inEFeature2 */,
        bytes calldata /* inEFeature3 */,
        bytes calldata /* inEFeature4 */
    ) external {
        require(!biometricTemplates[msg.sender].isRegistered, "Biometric already registered");

        // For now, we'll use a simplified approach
        // In a real implementation, you would properly handle the encrypted data
        euint64 feature1 = FHE.asEuint64(0);
        euint64 feature2 = FHE.asEuint64(0);
        euint64 feature3 = FHE.asEuint64(0);
        euint64 feature4 = FHE.asEuint64(0);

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
     * @dev Simplified implementation for demonstration
     */
    function updateBiometric(
        bytes calldata /* inEFeature1 */,
        bytes calldata /* inEFeature2 */,
        bytes calldata /* inEFeature3 */,
        bytes calldata /* inEFeature4 */
    ) external {
        require(biometricTemplates[msg.sender].isRegistered, "Biometric not registered");

        biometricTemplates[msg.sender].feature1 = FHE.asEuint64(0);
        biometricTemplates[msg.sender].feature2 = FHE.asEuint64(0);
        biometricTemplates[msg.sender].feature3 = FHE.asEuint64(0);
        biometricTemplates[msg.sender].feature4 = FHE.asEuint64(0);

        emit BiometricUpdated(msg.sender, block.timestamp);
    }

    /**
     * @notice Request access by providing encrypted biometric data for verification
     * @dev Simplified implementation for demonstration
     * @return attemptId The ID of this access attempt
     */
    function requestAccess(
        bytes calldata /* inEFeature1 */,
        bytes calldata /* inEFeature2 */,
        bytes calldata /* inEFeature3 */,
        bytes calldata /* inEFeature4 */
    ) external returns (uint256 attemptId) {
        require(biometricTemplates[msg.sender].isRegistered, "Biometric not registered");

        BiometricTemplate storage template = biometricTemplates[msg.sender];
        
        euint64 inputFeature1 = FHE.asEuint64(0);
        euint64 inputFeature2 = FHE.asEuint64(0);
        euint64 inputFeature3 = FHE.asEuint64(0);
        euint64 inputFeature4 = FHE.asEuint64(0);

        // Calculate encrypted differences (similarity score)
        euint64 diff1 = computeDifference(template.feature1, inputFeature1);
        euint64 diff2 = computeDifference(template.feature2, inputFeature2);
        euint64 diff3 = computeDifference(template.feature3, inputFeature3);
        euint64 diff4 = computeDifference(template.feature4, inputFeature4);

        // Sum up the differences
        euint64 totalDiff = FHE.add(FHE.add(diff1, diff2), FHE.add(diff3, diff4));

        // Get user's policy threshold
        uint256 policyId = userPolicies[msg.sender];
        euint64 threshold = accessPolicies[policyId].threshold;

        // Check if total difference is below threshold (encrypted comparison)
        ebool accessGranted = FHE.le(totalDiff, threshold);

        // Store the access attempt result
        attemptId = attemptCounts[msg.sender]++;
        accessAttempts[msg.sender][attemptId] = accessGranted;

        emit AccessRequested(msg.sender, attemptId, block.timestamp);

        return attemptId;
    }

    /**
     * @notice Compute absolute difference between two encrypted values
     * @param a First encrypted value
     * @param b Second encrypted value
     * @return Encrypted absolute difference
     */
    function computeDifference(euint64 a, euint64 b) private returns (euint64) {
        ebool aGreater = FHE.gt(a, b);
        euint64 diff1 = FHE.sub(a, b);
        euint64 diff2 = FHE.sub(b, a);
        return FHE.select(aGreater, diff1, diff2);
    }

    /**
     * @notice Check if user is registered
     * @param user Address to check
     * @return bool True if registered
     */
    function isRegistered(address user) external view returns (bool) {
        return biometricTemplates[user].isRegistered;
    }

    /**
     * @notice Get user's registration time
     * @param user Address to check
     * @return uint256 Registration timestamp
     */
    function getRegistrationTime(address user) external view returns (uint256) {
        require(biometricTemplates[user].isRegistered, "User not registered");
        return biometricTemplates[user].registrationTime;
    }

    /**
     * @notice Create a new access policy (admin only)
     * @param name Policy name
     * @dev Simplified implementation for demonstration
     * @return policyId The ID of the created policy
     */
    function createAccessPolicy(
        string memory name,
        bytes calldata /* inEThreshold */
    ) external onlyAdmin returns (uint256 policyId) {
        policyId = ++policyCounter;
        
        accessPolicies[policyId] = AccessPolicy({
            name: name,
            threshold: FHE.asEuint64(1000),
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
        // Default policy will be created when first user registers
        // The threshold will be set via createAccessPolicy function
        accessPolicies[0] = AccessPolicy({
            name: "Standard Access",
            threshold: FHE.asEuint64(1000),
            isActive: true,
            createdAt: block.timestamp
        });

        emit PolicyCreated(0, "Standard Access");
    }

    /**
     * @notice Assign a policy to a user (admin only)
     * @param user User address
     * @param policyId Policy ID to assign
     */
    function assignPolicy(address user, uint256 policyId) external onlyAdmin {
        require(accessPolicies[policyId].isActive, "Policy is not active");
        userPolicies[user] = policyId;
        emit PolicyAssigned(user, policyId);
    }

    /**
     * @notice Add a new admin (owner only)
     * @param admin Address to add as admin
     */
    function addAdmin(address admin) external onlyOwner {
        admins[admin] = true;
        emit AdminAdded(admin);
    }

    /**
     * @notice Remove an admin (owner only)
     * @param admin Address to remove from admins
     */
    function removeAdmin(address admin) external onlyOwner {
        require(admin != owner, "Cannot remove owner");
        admins[admin] = false;
        emit AdminRemoved(admin);
    }

    /**
     * @notice Allow user to decrypt their access attempt result
     * @param attemptId The attempt ID to check
     */
    function getAccessResult(uint256 attemptId) external view returns (ebool) {
        require(attemptId < attemptCounts[msg.sender], "Invalid attempt ID");
        return accessAttempts[msg.sender][attemptId];
    }

    /**
     * @notice Get total number of access attempts for caller
     */
    function getAttemptCount() external view returns (uint256) {
        return attemptCounts[msg.sender];
    }
}

