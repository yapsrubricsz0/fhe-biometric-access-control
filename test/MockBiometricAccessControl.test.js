import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe("MockBiometricAccessControl", function () {
  async function deployFixture() {
    const [owner, user1, user2, admin] = await ethers.getSigners();

    const MockBiometricAccessControl = await ethers.getContractFactory("MockBiometricAccessControl");
    const accessControl = await MockBiometricAccessControl.deploy();

    return { accessControl, owner, user1, user2, admin };
  }

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      const { accessControl, owner } = await loadFixture(deployFixture);
      expect(await accessControl.owner()).to.equal(owner.address);
    });

    it("Should make owner an admin", async function () {
      const { accessControl, owner } = await loadFixture(deployFixture);
      expect(await accessControl.admins(owner.address)).to.be.true;
    });

    it("Should create default policy", async function () {
      const { accessControl } = await loadFixture(deployFixture);
      const policy = await accessControl.accessPolicies(0);
      expect(policy.name).to.equal("Standard Access");
      expect(policy.threshold).to.equal(1000);
      expect(policy.isActive).to.be.true;
    });
  });

  describe("Biometric Registration", function () {
    it("Should register biometric successfully", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await expect(accessControl.connect(user1).registerBiometric(100, 200, 300, 400))
        .to.emit(accessControl, "BiometricRegistered")
        .withArgs(user1.address, await ethers.provider.getBlock("latest").then(b => b.timestamp + 1));

      expect(await accessControl.isRegistered(user1.address)).to.be.true;
    });

    it("Should not allow duplicate registration", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await accessControl.connect(user1).registerBiometric(100, 200, 300, 400);
      
      await expect(
        accessControl.connect(user1).registerBiometric(100, 200, 300, 400)
      ).to.be.revertedWith("Biometric already registered");
    });

    it("Should assign default policy on registration", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await accessControl.connect(user1).registerBiometric(100, 200, 300, 400);
      
      expect(await accessControl.userPolicies(user1.address)).to.equal(0);
    });
  });

  describe("Biometric Update", function () {
    it("Should update biometric successfully", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await accessControl.connect(user1).registerBiometric(100, 200, 300, 400);
      
      await expect(accessControl.connect(user1).updateBiometric(150, 250, 350, 450))
        .to.emit(accessControl, "BiometricUpdated");
    });

    it("Should not allow update without registration", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await expect(
        accessControl.connect(user1).updateBiometric(150, 250, 350, 450)
      ).to.be.revertedWith("Biometric not registered");
    });
  });

  describe("Access Control", function () {
    it("Should grant access with matching biometrics", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await accessControl.connect(user1).registerBiometric(1000, 2000, 3000, 4000);
      
      const tx = await accessControl.connect(user1).requestAccess(1001, 2001, 3001, 4001);
      const receipt = await tx.wait();

      expect(receipt.logs.some(log => {
        try {
          const parsed = accessControl.interface.parseLog(log);
          return parsed.name === "AccessGranted";
        } catch {
          return false;
        }
      })).to.be.true;

      expect(await accessControl.connect(user1).getAccessResult(0)).to.be.true;
    });

    it("Should deny access with non-matching biometrics", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await accessControl.connect(user1).registerBiometric(1000, 2000, 3000, 4000);
      
      const tx = await accessControl.connect(user1).requestAccess(5000, 6000, 7000, 8000);
      const receipt = await tx.wait();

      expect(receipt.logs.some(log => {
        try {
          const parsed = accessControl.interface.parseLog(log);
          return parsed.name === "AccessDenied";
        } catch {
          return false;
        }
      })).to.be.true;

      expect(await accessControl.connect(user1).getAccessResult(0)).to.be.false;
    });

    it("Should not allow access request without registration", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await expect(
        accessControl.connect(user1).requestAccess(100, 200, 300, 400)
      ).to.be.revertedWith("Biometric not registered");
    });

    it("Should track multiple access attempts", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await accessControl.connect(user1).registerBiometric(1000, 2000, 3000, 4000);
      
      await accessControl.connect(user1).requestAccess(1001, 2001, 3001, 4001);
      await accessControl.connect(user1).requestAccess(5000, 6000, 7000, 8000);
      await accessControl.connect(user1).requestAccess(1000, 2000, 3000, 4000);

      expect(await accessControl.connect(user1).getAttemptCount()).to.equal(3);
      expect(await accessControl.connect(user1).getAccessResult(0)).to.be.true;
      expect(await accessControl.connect(user1).getAccessResult(1)).to.be.false;
      expect(await accessControl.connect(user1).getAccessResult(2)).to.be.true;
    });
  });

  describe("Admin Management", function () {
    it("Should add admin by owner", async function () {
      const { accessControl, owner, admin } = await loadFixture(deployFixture);

      await expect(accessControl.connect(owner).addAdmin(admin.address))
        .to.emit(accessControl, "AdminAdded")
        .withArgs(admin.address);

      expect(await accessControl.admins(admin.address)).to.be.true;
    });

    it("Should not allow non-owner to add admin", async function () {
      const { accessControl, user1, admin } = await loadFixture(deployFixture);

      await expect(
        accessControl.connect(user1).addAdmin(admin.address)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should remove admin by owner", async function () {
      const { accessControl, owner, admin } = await loadFixture(deployFixture);

      await accessControl.connect(owner).addAdmin(admin.address);
      await accessControl.connect(owner).removeAdmin(admin.address);

      expect(await accessControl.admins(admin.address)).to.be.false;
    });

    it("Should not allow removing owner as admin", async function () {
      const { accessControl, owner } = await loadFixture(deployFixture);

      await expect(
        accessControl.connect(owner).removeAdmin(owner.address)
      ).to.be.revertedWith("Cannot remove owner");
    });
  });

  describe("Policy Management", function () {
    it("Should create access policy", async function () {
      const { accessControl, owner } = await loadFixture(deployFixture);

      await expect(accessControl.connect(owner).createAccessPolicy("High Security", 500))
        .to.emit(accessControl, "PolicyCreated")
        .withArgs(1, "High Security");

      const policy = await accessControl.accessPolicies(1);
      expect(policy.name).to.equal("High Security");
      expect(policy.threshold).to.equal(500);
      expect(policy.isActive).to.be.true;
    });

    it("Should not allow non-admin to create policy", async function () {
      const { accessControl, user1 } = await loadFixture(deployFixture);

      await expect(
        accessControl.connect(user1).createAccessPolicy("Test", 500)
      ).to.be.revertedWith("Only admins can call this function");
    });

    it("Should assign policy to user", async function () {
      const { accessControl, owner, user1 } = await loadFixture(deployFixture);

      await accessControl.connect(owner).createAccessPolicy("Custom", 1500);
      
      await expect(accessControl.connect(owner).assignPolicy(user1.address, 1))
        .to.emit(accessControl, "PolicyAssigned")
        .withArgs(user1.address, 1);

      expect(await accessControl.userPolicies(user1.address)).to.equal(1);
    });

    it("Should not assign inactive policy", async function () {
      const { accessControl, owner, user1 } = await loadFixture(deployFixture);

      await accessControl.connect(owner).createAccessPolicy("Test", 500);
      await accessControl.connect(owner).deactivatePolicy(1);

      await expect(
        accessControl.connect(owner).assignPolicy(user1.address, 1)
      ).to.be.revertedWith("Policy is not active");
    });

    it("Should deactivate and reactivate policy", async function () {
      const { accessControl, owner } = await loadFixture(deployFixture);

      await accessControl.connect(owner).createAccessPolicy("Test", 500);
      await accessControl.connect(owner).deactivatePolicy(1);

      let policy = await accessControl.accessPolicies(1);
      expect(policy.isActive).to.be.false;

      await accessControl.connect(owner).activatePolicy(1);
      policy = await accessControl.accessPolicies(1);
      expect(policy.isActive).to.be.true;
    });

    it("Should not deactivate default policy", async function () {
      const { accessControl, owner } = await loadFixture(deployFixture);

      await expect(
        accessControl.connect(owner).deactivatePolicy(0)
      ).to.be.revertedWith("Cannot deactivate default policy");
    });
  });

  describe("Policy-based Access Control", function () {
    it("Should use custom policy threshold", async function () {
      const { accessControl, owner, user1 } = await loadFixture(deployFixture);

      // Create strict policy with threshold 100
      await accessControl.connect(owner).createAccessPolicy("Strict", 100);
      await accessControl.connect(owner).assignPolicy(user1.address, 1);

      await accessControl.connect(user1).registerBiometric(1000, 2000, 3000, 4000);
      
      // This would pass with default policy (1000) but fails with strict policy (100)
      const tx = await accessControl.connect(user1).requestAccess(1050, 2050, 3050, 4050);
      const receipt = await tx.wait();

      const accessDenied = receipt.logs.some(log => {
        try {
          const parsed = accessControl.interface.parseLog(log);
          return parsed.name === "AccessDenied";
        } catch {
          return false;
        }
      });

      expect(accessDenied).to.be.true;
      expect(await accessControl.connect(user1).getAccessResult(0)).to.be.false;
    });
  });
});

