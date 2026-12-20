import { expect } from "chai";
import hre from "hardhat";
import {
  parseEther,
  keccak256,
  stringToHex,
  encodePacked,
  formatEther,
} from "viem";

describe("EventManagement", function () {
  let priceOracle: any;
  let eventManagement: any;
  let deployer: any;
  let oracleSigner: any;
  let organizer: any;
  let user: any;

  async function createValidOracleData(taxRate: bigint, region: string) {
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
    return { taxRate, region, timestamp, signature };
  }

  beforeEach(async function () {
    if (!(hre as any).viem) {
      (hre as any).viem = await import("../scripts/viem-shim").then((m) =>
        m.createViemShim(hre)
      );
    }

    [deployer, oracleSigner, organizer, user] = await (
      hre as any
    ).viem.getWalletClients();

    priceOracle = await (hre as any).viem.deployContract("PriceOracle", [
      oracleSigner.account.address,
    ]);

    eventManagement = await (hre as any).viem.deployContract(
      "EventManagement",
      [priceOracle.address]
    );

    const ORGANIZER_ROLE = keccak256(stringToHex("ORGANIZER_ROLE"));
    await eventManagement.write.grantRole(
      [ORGANIZER_ROLE, organizer.account.address],
      {
        account: deployer.account,
      }
    );
  });

  describe("Deployment", function () {
    it("Should set the correct oracle address", async function () {
      const oracle = await eventManagement.read.priceOracle();
      expect(oracle.toLowerCase()).to.equal(priceOracle.address.toLowerCase());
    });

    it("Should grant admin role to deployer", async function () {
      const ADMIN_ROLE = keccak256(stringToHex("ADMIN_ROLE"));
      const hasRole = await eventManagement.read.hasRole([
        ADMIN_ROLE,
        deployer.account.address,
      ]);
      expect(hasRole).to.be.true;
    });
  });

  describe("Create Event", function () {
    it("Should create event with valid oracle data", async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

      const tierInputs = [
        {
          name: "VIP",
          tierType: 1,
          price: parseEther("1"),
          capacity: 100n,
          seats: ["A1", "A2", "A3"],
        },
      ];

      const eventId = await eventManagement.write.createEvent(
        ["ipfs://venue", futureDate, tierInputs, oracleData],
        { account: organizer.account }
      );

      const event = await eventManagement.read.getEvent([0n]);
      expect(event.organizer.toLowerCase()).to.equal(
        organizer.account.address.toLowerCase()
      );
      expect(event.isActive).to.be.true;
    });

    it("Should calculate final price with tax correctly", async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);
      const basePrice = parseEther("1");

      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: basePrice,
          capacity: 100n,
          seats: [],
        },
      ];

      await eventManagement.write.createEvent(
        ["ipfs://venue", futureDate, tierInputs, oracleData],
        { account: organizer.account }
      );

      const tier = await eventManagement.read.getTier([0n, 0n]);
      const expectedPrice = basePrice + (basePrice * 10n) / 100n;
      expect(tier.price).to.equal(expectedPrice);
    });

    it("Should create hybrid event with seated and standing tiers", async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

      const tierInputs = [
        {
          name: "VIP Seated",
          tierType: 1,
          price: parseEther("2"),
          capacity: 0n,
          seats: ["A1", "A2", "A3"],
        },
        {
          name: "Standing",
          tierType: 0,
          price: parseEther("0.5"),
          capacity: 500n,
          seats: [],
        },
      ];

      await eventManagement.write.createEvent(
        ["ipfs://venue", futureDate, tierInputs, oracleData],
        { account: organizer.account }
      );

      const event = await eventManagement.read.getEvent([0n]);
      expect(event.tierCount).to.equal(2n);
      expect(event.totalCapacity).to.equal(503n);
    });

    it("Should reject event with invalid oracle data", async function () {
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);
      const timestamp = BigInt(Math.floor(Date.now() / 1000));

      const messageHash = keccak256(
        encodePacked(
          ["uint256", "string", "uint256"],
          [10n, "DKI_Jakarta", timestamp]
        )
      );

      const badSignature = await user.signMessage({
        message: { raw: messageHash },
      });

      const badOracleData = {
        taxRate: 10n,
        region: "DKI_Jakarta",
        timestamp,
        signature: badSignature,
      };

      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];

      await expect(
        eventManagement.write.createEvent(
          ["ipfs://venue", futureDate, tierInputs, badOracleData],
          { account: organizer.account }
        )
      ).to.be.rejected;
    });

    it("Should reject event with past date", async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const pastDate = BigInt(Math.floor(Date.now() / 1000) - 86400);

      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];

      await expect(
        eventManagement.write.createEvent(
          ["ipfs://venue", pastDate, tierInputs, oracleData],
          { account: organizer.account }
        )
      ).to.be.rejected;
    });

    it("Should reject event with no tiers", async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

      await expect(
        eventManagement.write.createEvent(
          ["ipfs://venue", futureDate, [], oracleData],
          { account: organizer.account }
        )
      ).to.be.rejected;
    });

    it("Should reject seated tier with no seats", async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

      const tierInputs = [
        {
          name: "VIP",
          tierType: 1,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];

      await expect(
        eventManagement.write.createEvent(
          ["ipfs://venue", futureDate, tierInputs, oracleData],
          { account: organizer.account }
        )
      ).to.be.rejected;
    });

    it("Should reject non-organizer from creating events", async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];

      await expect(
        eventManagement.write.createEvent(
          ["ipfs://venue", futureDate, tierInputs, oracleData],
          { account: user.account }
        )
      ).to.be.rejected;
    });
  });

  describe("Venue Authorization", function () {
    let eventId: bigint;

    beforeEach(async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];

      await eventManagement.write.createEvent(
        ["ipfs://venue", futureDate, tierInputs, oracleData],
        { account: organizer.account }
      );
      eventId = 0n;
    });

    it("Should allow organizer to set venue access code", async function () {
      const accessCode = "SECRET123";
      const codeHash = keccak256(stringToHex(accessCode));

      await eventManagement.write.setVenueAccessCode([eventId, codeHash], {
        account: organizer.account,
      });

      const storedHash = await eventManagement.read.venueAccessCodes([eventId]);
      expect(storedHash).to.equal(codeHash);
    });

    it("Should allow staff to authorize with correct code", async function () {
      const accessCode = "SECRET123";
      const codeHash = keccak256(stringToHex(accessCode));

      await eventManagement.write.setVenueAccessCode([eventId, codeHash], {
        account: organizer.account,
      });

      await eventManagement.write.authorizeVenueStaff([eventId, accessCode], {
        account: user.account,
      });

      const isAuthorized = await eventManagement.read.isAuthorizedVenueStaff([
        eventId,
        user.account.address,
      ]);
      expect(isAuthorized).to.be.true;
    });

    it("Should reject staff with incorrect code", async function () {
      const accessCode = "SECRET123";
      const wrongCode = "WRONG";
      const codeHash = keccak256(stringToHex(accessCode));

      await eventManagement.write.setVenueAccessCode([eventId, codeHash], {
        account: organizer.account,
      });

      await expect(
        eventManagement.write.authorizeVenueStaff([eventId, wrongCode], {
          account: user.account,
        })
      ).to.be.rejected;
    });

    it("Should only allow organizer to set access code", async function () {
      const accessCode = "SECRET123";
      const codeHash = keccak256(stringToHex(accessCode));

      await expect(
        eventManagement.write.setVenueAccessCode([eventId, codeHash], {
          account: user.account,
        })
      ).to.be.rejected;
    });
  });

  describe("Cancel Event", function () {
    let eventId: bigint;

    beforeEach(async function () {
      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];

      await eventManagement.write.createEvent(
        ["ipfs://venue", futureDate, tierInputs, oracleData],
        { account: organizer.account }
      );
      eventId = 0n;
    });

    it("Should allow organizer to cancel event", async function () {
      await eventManagement.write.cancelEvent([eventId], {
        account: organizer.account,
      });

      const event = await eventManagement.read.getEvent([eventId]);
      expect(event.isActive).to.be.false;
      expect(event.isCancelled).to.be.true;
    });

    it("Should emit EventCancelled event", async function () {
      if (!(hre as any).viem) {
        (hre as any).viem = await import("../scripts/viem-shim").then((m) =>
          m.createViemShim(hre)
        );
      }
      const publicClient = await (hre as any).viem.getPublicClient();

      const hash = await eventManagement.write.cancelEvent([eventId], {
        account: organizer.account,
      });

      await publicClient.waitForTransactionReceipt({ hash });
      const events = await eventManagement.getEvents.EventCancelled();

      expect(events.length).to.be.greaterThan(0);
    });

    it("Should not allow non-organizer to cancel event", async function () {
      await expect(
        eventManagement.write.cancelEvent([eventId], {
          account: user.account,
        })
      ).to.be.rejected;
    });
  });

  describe("Pause/Unpause", function () {
    it("Should allow admin to pause contract", async function () {
      await eventManagement.write.pause({ account: deployer.account });

      const paused = await eventManagement.read.paused();
      expect(paused).to.be.true;
    });

    it("Should allow admin to unpause contract", async function () {
      await eventManagement.write.pause({ account: deployer.account });
      await eventManagement.write.unpause({ account: deployer.account });

      const paused = await eventManagement.read.paused();
      expect(paused).to.be.false;
    });

    it("Should not allow non-admin to pause", async function () {
      await expect(eventManagement.write.pause({ account: user.account })).to.be
        .rejected;
    });

    it("Should prevent creating events when paused", async function () {
      await eventManagement.write.pause({ account: deployer.account });

      const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
      const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];

      await expect(
        eventManagement.write.createEvent(
          ["ipfs://venue", futureDate, tierInputs, oracleData],
          { account: organizer.account }
        )
      ).to.be.rejected;
    });
  });
});
