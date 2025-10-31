// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import "../contracts/MockBiometricAccessControl.sol";

contract MockBiometricAccessControlTest is Test {
    MockBiometricAccessControl public accessControl;
    address public owner;
    address public user1;
    address public user2;
    address public admin;

    function setUp() public {
        owner = address(this);
        user1 = address(0x1);
        user2 = address(0x2);
        admin = address(0x3);

        accessControl = new MockBiometricAccessControl();
    }

    function testInitialState() public view {
        assertEq(accessControl.owner(), owner);
        assertTrue(accessControl.admins(owner));
        assertEq(accessControl.policyCounter(), 0);
    }

    function testRegisterBiometric() public {
        vm.startPrank(user1);
        
        accessControl.registerBiometric(100, 200, 300, 400);
        
        assertTrue(accessControl.isRegistered(user1));
        assertEq(accessControl.getRegistrationTime(user1), block.timestamp);
        assertEq(accessControl.attemptCounts(user1), 0);
        
        vm.stopPrank();
    }

    function testCannotRegisterTwice() public {
        vm.startPrank(user1);
        
        accessControl.registerBiometric(100, 200, 300, 400);
        
        vm.expectRevert("Biometric already registered");
        accessControl.registerBiometric(100, 200, 300, 400);
        
        vm.stopPrank();
    }

    function testUpdateBiometric() public {
        vm.startPrank(user1);
        
        accessControl.registerBiometric(100, 200, 300, 400);
        accessControl.updateBiometric(150, 250, 350, 450);
        
        vm.stopPrank();
    }

    function testCannotUpdateWithoutRegistration() public {
        vm.startPrank(user1);
        
        vm.expectRevert("Biometric not registered");
        accessControl.updateBiometric(150, 250, 350, 450);
        
        vm.stopPrank();
    }

    function testRequestAccessSuccess() public {
        vm.startPrank(user1);
        
        // Register with specific features
        accessControl.registerBiometric(1000, 2000, 3000, 4000);
        
        // Request access with similar features (within threshold of 1000)
        (uint256 attemptId, bool granted) = accessControl.requestAccess(1001, 2001, 3001, 4001);
        
        assertEq(attemptId, 0);
        assertTrue(granted);
        assertTrue(accessControl.getAccessResult(0));
        assertEq(accessControl.getAttemptCount(), 1);
        
        vm.stopPrank();
    }

    function testRequestAccessDenied() public {
        vm.startPrank(user1);
        
        // Register with specific features
        accessControl.registerBiometric(1000, 2000, 3000, 4000);
        
        // Request access with very different features (exceeds threshold of 1000)
        (uint256 attemptId, bool granted) = accessControl.requestAccess(2000, 3000, 4000, 5000);
        
        assertEq(attemptId, 0);
        assertFalse(granted);
        assertFalse(accessControl.getAccessResult(0));
        
        vm.stopPrank();
    }

    function testCannotRequestAccessWithoutRegistration() public {
        vm.startPrank(user1);
        
        vm.expectRevert("Biometric not registered");
        accessControl.requestAccess(100, 200, 300, 400);
        
        vm.stopPrank();
    }

    function testAddAdmin() public {
        accessControl.addAdmin(admin);
        assertTrue(accessControl.admins(admin));
    }

    function testOnlyOwnerCanAddAdmin() public {
        vm.startPrank(user1);
        
        vm.expectRevert("Only owner can call this function");
        accessControl.addAdmin(admin);
        
        vm.stopPrank();
    }

    function testRemoveAdmin() public {
        accessControl.addAdmin(admin);
        accessControl.removeAdmin(admin);
        assertFalse(accessControl.admins(admin));
    }

    function testCannotRemoveOwnerAsAdmin() public {
        vm.expectRevert("Cannot remove owner");
        accessControl.removeAdmin(owner);
    }

    function testCreateAccessPolicy() public {
        uint256 policyId = accessControl.createAccessPolicy("High Security", 500);
        
        assertEq(policyId, 1);
        
        (string memory name, uint64 threshold, bool isActive, uint256 createdAt) = accessControl.accessPolicies(policyId);
        assertEq(name, "High Security");
        assertEq(threshold, 500);
        assertTrue(isActive);
        assertEq(createdAt, block.timestamp);
    }

    function testOnlyAdminCanCreatePolicy() public {
        vm.startPrank(user1);
        
        vm.expectRevert("Only admins can call this function");
        accessControl.createAccessPolicy("Test Policy", 500);
        
        vm.stopPrank();
    }

    function testAssignPolicy() public {
        uint256 policyId = accessControl.createAccessPolicy("Custom Policy", 2000);
        accessControl.assignPolicy(user1, policyId);
        
        assertEq(accessControl.userPolicies(user1), policyId);
    }

    function testCannotAssignInactivePolicy() public {
        uint256 policyId = accessControl.createAccessPolicy("Test Policy", 500);
        accessControl.deactivatePolicy(policyId);
        
        vm.expectRevert("Policy is not active");
        accessControl.assignPolicy(user1, policyId);
    }

    function testDeactivatePolicy() public {
        uint256 policyId = accessControl.createAccessPolicy("Test Policy", 500);
        accessControl.deactivatePolicy(policyId);
        
        (, , bool isActive, ) = accessControl.accessPolicies(policyId);
        assertFalse(isActive);
    }

    function testCannotDeactivateDefaultPolicy() public {
        vm.expectRevert("Cannot deactivate default policy");
        accessControl.deactivatePolicy(0);
    }

    function testActivatePolicy() public {
        uint256 policyId = accessControl.createAccessPolicy("Test Policy", 500);
        accessControl.deactivatePolicy(policyId);
        accessControl.activatePolicy(policyId);
        
        (, , bool isActive, ) = accessControl.accessPolicies(policyId);
        assertTrue(isActive);
    }

    function testMultipleAccessAttempts() public {
        vm.startPrank(user1);
        
        accessControl.registerBiometric(1000, 2000, 3000, 4000);
        
        // First attempt - success
        (uint256 attemptId1, bool granted1) = accessControl.requestAccess(1001, 2001, 3001, 4001);
        assertEq(attemptId1, 0);
        assertTrue(granted1);
        
        // Second attempt - fail
        (uint256 attemptId2, bool granted2) = accessControl.requestAccess(5000, 6000, 7000, 8000);
        assertEq(attemptId2, 1);
        assertFalse(granted2);
        
        // Third attempt - success
        (uint256 attemptId3, bool granted3) = accessControl.requestAccess(1000, 2000, 3000, 4000);
        assertEq(attemptId3, 2);
        assertTrue(granted3);
        
        assertEq(accessControl.getAttemptCount(), 3);
        
        vm.stopPrank();
    }

    function testGetUserPolicy() public {
        vm.startPrank(user1);
        accessControl.registerBiometric(100, 200, 300, 400);
        vm.stopPrank();
        
        assertEq(accessControl.getUserPolicy(user1), 0);
        
        uint256 policyId = accessControl.createAccessPolicy("Custom", 1500);
        accessControl.assignPolicy(user1, policyId);
        
        assertEq(accessControl.getUserPolicy(user1), policyId);
    }
}

