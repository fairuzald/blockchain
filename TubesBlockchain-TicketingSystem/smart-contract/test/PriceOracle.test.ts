import { expect } from "chai";
import hre from "hardhat";
import { parseEther, keccak256, stringToHex, encodePacked } from "viem";

describe("PriceOracle", function () {
  let priceOracle: any;
  let deployer: any;
  let oracleSigner: any;
  let unauthorized: any;

  beforeEach(async function () {
    if (!(hre as any).viem) {
      (hre as any).viem = await import("../scripts/viem-shim").then((m) =>
        m.createViemShim(hre)
      );
    }

    [deployer, oracleSigner, unauthorized] = await (
      hre as any
    ).viem.getWalletClients();

    priceOracle = await (hre as any).viem.deployContract("PriceOracle", [
      oracleSigner.account.address,
    ]);
  });

  describe("Deployment", function () {
    it("Should set the correct oracle signer", async function () {
      const signer = await priceOracle.read.oracleSigner();
      expect(signer.toLowerCase()).to.equal(
        oracleSigner.account.address.toLowerCase()
      );
    });

    it("Should grant admin role to deployer", async function () {
      const ADMIN_ROLE = keccak256(stringToHex("ADMIN_ROLE"));
      const hasRole = await priceOracle.read.hasRole([
        ADMIN_ROLE,
        deployer.account.address,
      ]);
      expect(hasRole).to.be.true;
    });

    it("Should revert if oracle signer is zero address", async function () {
      await expect(
        hre.viem.deployContract("PriceOracle", [
          "0x0000000000000000000000000000000000000000",
        ])
      ).to.be.rejected;
    });
  });

  describe("Verify Tax Data", function () {
    it("Should verify valid signature", async function () {
      const taxRate = 10n;
      const region = "DKI_Jakarta";
      const timestamp = BigInt(Math.floor(Date.now() / 1000));

      const messageHash = keccak256(
        encodePacked(
          ["uint256", "string", "uint256"],
          [taxRate, region, timestamp]
        )
      );

      const signature = await oracleSigner.signMessage({
        message: { raw: messageHash },
      });

      const isValid = await priceOracle.read.verifyTaxData([
        taxRate,
        region,
        timestamp,
        signature,
      ]);

      expect(isValid).to.be.true;
    });

    it("Should reject invalid signature", async function () {
      const taxRate = 10n;
      const region = "DKI_Jakarta";
      const timestamp = BigInt(Math.floor(Date.now() / 1000));

      const messageHash = keccak256(
        encodePacked(
          ["uint256", "string", "uint256"],
          [taxRate, region, timestamp]
        )
      );

      const signature = await unauthorized.signMessage({
        message: { raw: messageHash },
      });

      const isValid = await priceOracle.read.verifyTaxData([
        taxRate,
        region,
        timestamp,
        signature,
      ]);

      expect(isValid).to.be.false;
    });

    it("Should reject expired timestamp", async function () {
      const taxRate = 10n;
      const region = "DKI_Jakarta";
      const timestamp = BigInt(Math.floor(Date.now() / 1000) - 7200);

      const messageHash = keccak256(
        encodePacked(
          ["uint256", "string", "uint256"],
          [taxRate, region, timestamp]
        )
      );

      const signature = await oracleSigner.signMessage({
        message: { raw: messageHash },
      });

      await expect(
        priceOracle.read.verifyTaxData([taxRate, region, timestamp, signature])
      ).to.be.rejected;
    });

    it("Should reject signature with wrong length", async function () {
      const taxRate = 10n;
      const region = "DKI_Jakarta";
      const timestamp = BigInt(Math.floor(Date.now() / 1000));

      const invalidSignature = "0x1234";

      await expect(
        priceOracle.read.verifyTaxData([
          taxRate,
          region,
          timestamp,
          invalidSignature,
        ])
      ).to.be.rejected;
    });
  });

  describe("Update Oracle Signer", function () {
    it("Should allow admin to update oracle signer", async function () {
      const newSigner = unauthorized.account.address;

      await priceOracle.write.updateOracleSigner([newSigner], {
        account: deployer.account,
      });

      const updatedSigner = await priceOracle.read.oracleSigner();
      expect(updatedSigner.toLowerCase()).to.equal(newSigner.toLowerCase());
    });

    it("Should emit OracleSignerUpdated event", async function () {
      const newSigner = unauthorized.account.address;

      if (!(hre as any).viem) {
        (hre as any).viem = await import("../scripts/viem-shim").then((m) =>
          m.createViemShim(hre)
        );
      }
      const publicClient = await (hre as any).viem.getPublicClient();
      const hash = await priceOracle.write.updateOracleSigner([newSigner], {
        account: deployer.account,
      });

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      const events = await priceOracle.getEvents.OracleSignerUpdated();

      expect(events.length).to.be.greaterThan(0);
    });

    it("Should revert if non-admin tries to update", async function () {
      const newSigner = unauthorized.account.address;

      await expect(
        priceOracle.write.updateOracleSigner([newSigner], {
          account: unauthorized.account,
        })
      ).to.be.rejected;
    });

    it("Should revert if new signer is zero address", async function () {
      await expect(
        priceOracle.write.updateOracleSigner(
          ["0x0000000000000000000000000000000000000000"],
          {
            account: deployer.account,
          }
        )
      ).to.be.rejected;
    });
  });
});
