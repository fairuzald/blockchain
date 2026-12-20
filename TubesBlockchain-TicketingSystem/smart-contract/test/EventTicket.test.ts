import { expect } from "chai";
import hre from "hardhat";
import { parseEther, keccak256, stringToHex, encodePacked } from "viem";

describe("EventTicket", function () {
  let priceOracle: any;
  let eventManagement: any;
  let eventTicket: any;
  let deployer: any;
  let oracleSigner: any;
  let organizer: any;
  let buyer: any;
  let buyer2: any;
  let venueStaff: any;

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

  async function createTestEvent(tiers: any[]) {
    const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
    const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

    await eventManagement.write.createEvent(
      ["ipfs://venue", futureDate, tiers, oracleData],
      { account: organizer.account }
    );
  }

  beforeEach(async function () {
    if (!(hre as any).viem) {
      (hre as any).viem = await import("../scripts/viem-shim").then((m) =>
        m.createViemShim(hre)
      );
    }

    [deployer, oracleSigner, organizer, buyer, buyer2, venueStaff] = await (
      hre as any
    ).viem.getWalletClients();

    priceOracle = await (hre as any).viem.deployContract("PriceOracle", [
      oracleSigner.account.address,
    ]);

    eventManagement = await (hre as any).viem.deployContract(
      "EventManagement",
      [priceOracle.address]
    );

    eventTicket = await (hre as any).viem.deployContract("EventTicket", [
      eventManagement.address,
    ]);

    await eventManagement.write.setTicketContract([eventTicket.address], {
      account: deployer.account,
    });

    const ORGANIZER_ROLE = keccak256(stringToHex("ORGANIZER_ROLE"));
    await eventManagement.write.grantRole(
      [ORGANIZER_ROLE, organizer.account.address],
      {
        account: deployer.account,
      }
    );
  });

  describe("Deployment", function () {
    it("Should set the correct event management address", async function () {
      const eventMgmt = await eventTicket.read.eventManagement();
      expect(eventMgmt.toLowerCase()).to.equal(
        eventManagement.address.toLowerCase()
      );
    });

    it("Should set correct name and symbol", async function () {
      const name = await eventTicket.read.name();
      const symbol = await eventTicket.read.symbol();

      expect(name).to.equal("Event Ticket");
      expect(symbol).to.equal("TICKET");
    });
  });

  describe("Purchase Tickets - Standing Tier", function () {
    beforeEach(async function () {
      const tierInputs = [
        {
          name: "Standing",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];
      await createTestEvent(tierInputs);
    });

    it("Should purchase single ticket successfully", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);
      const [tokenIds, seats] = await eventTicket.write.purchaseTickets(
        [0n, 0n, 1n],
        { account: buyer.account, value: tier.price }
      );

      expect(tokenIds.length).to.equal(1);
      expect(seats.length).to.equal(1);
      expect(seats[0]).to.equal("");

      const owner = await eventTicket.read.ownerOf([tokenIds[0]]);
      expect(owner.toLowerCase()).to.equal(buyer.account.address.toLowerCase());
    });

    it("Should purchase multiple tickets in one transaction", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);
      const quantity = 5n;
      const totalPrice = tier.price * quantity;

      const [tokenIds, seats] = await eventTicket.write.purchaseTickets(
        [0n, 0n, quantity],
        { account: buyer.account, value: totalPrice }
      );

      expect(tokenIds.length).to.equal(Number(quantity));
      expect(seats.length).to.equal(Number(quantity));

      for (let i = 0; i < seats.length; i++) {
        expect(seats[i]).to.equal("");
      }
    });

    it("Should increment sold tickets counter", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);
      const quantity = 3n;

      await eventTicket.write.purchaseTickets([0n, 0n, quantity], {
        account: buyer.account,
        value: tier.price * quantity,
      });

      const updatedTier = await eventManagement.read.getTier([0n, 0n]);
      expect(updatedTier.sold).to.equal(quantity);
    });

    it("Should reject purchase with insufficient payment", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);
      const incorrectValue = tier.price - 1n;

      await expect(
        eventTicket.write.purchaseTickets([0n, 0n, 1n], {
          account: buyer.account,
          value: incorrectValue,
        })
      ).to.be.rejected;
    });

    it("Should reject purchase when capacity exceeded", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);

      await expect(
        eventTicket.write.purchaseTickets([0n, 0n, 101n], {
          account: buyer.account,
          value: tier.price * 101n,
        })
      ).to.be.rejected;
    });

    it("Should reject purchase with invalid quantity", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);

      await expect(
        eventTicket.write.purchaseTickets([0n, 0n, 0n], {
          account: buyer.account,
          value: 0n,
        })
      ).to.be.rejected;

      await expect(
        eventTicket.write.purchaseTickets([0n, 0n, 11n], {
          account: buyer.account,
          value: tier.price * 11n,
        })
      ).to.be.rejected;
    });

    it("Should emit TicketMinted events", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);
      if (!(hre as any).viem) {
        (hre as any).viem = await import("../scripts/viem-shim").then((m) =>
          m.createViemShim(hre)
        );
      }
      const publicClient = await (hre as any).viem.getPublicClient();

      const tx = await eventTicket.write.purchaseTickets([0n, 0n, 2n], {
        account: buyer.account,
        value: tier.price * 2n,
      });

      // wait for txn to be mined
      await publicClient.waitForTransaction(tx.hash || tx);

      // query events using underlying ethers contract
      const events = await (eventTicket as any).contract.queryFilter(
        (eventTicket as any).contract.filters.TicketMinted()
      );

      expect(events.length).to.equal(2);
    });
  });

  describe("Purchase Tickets - Seated Tier", function () {
    beforeEach(async function () {
      const tierInputs = [
        {
          name: "VIP Seated",
          tierType: 1,
          price: parseEther("2"),
          capacity: 0n,
          seats: ["A1", "A2", "A3", "A4", "A5"],
        },
      ];
      await createTestEvent(tierInputs);
    });

    it("Should assign seats for seated tier", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);

      const [tokenIds, seats] = await eventTicket.write.purchaseTickets(
        [0n, 0n, 2n],
        { account: buyer.account, value: tier.price * 2n }
      );

      expect(seats.length).to.equal(2);
      expect(seats[0]).to.not.equal("");
      expect(seats[1]).to.not.equal("");
      expect(seats[0]).to.not.equal(seats[1]);
    });

    it("Should mark seats as taken", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);

      const [tokenIds, seats] = await eventTicket.write.purchaseTickets(
        [0n, 0n, 1n],
        { account: buyer.account, value: tier.price }
      );

      const isTaken = await eventManagement.read.isSeatAvailable([
        0n,
        0n,
        seats[0],
      ]);
      expect(isTaken).to.be.false;
    });

    it("Should prevent purchasing more tickets than available seats", async function () {
      const tier = await eventManagement.read.getTier([0n, 0n]);

      await expect(
        eventTicket.write.purchaseTickets([0n, 0n, 6n], {
          account: buyer.account,
          value: tier.price * 6n,
        })
      ).to.be.rejected;
    });
  });

  describe("Resale Market", function () {
    let tokenId: bigint;
    let tierPrice: bigint;

    beforeEach(async function () {
      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];
      await createTestEvent(tierInputs);

      const tier = await eventManagement.read.getTier([0n, 0n]);
      tierPrice = tier.price;

      const [tokenIds] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
        account: buyer.account,
        value: tierPrice,
      });

      tokenId = tokenIds[0];
    });

    it("Should list ticket for resale at original price", async function () {
      await eventTicket.write.listTicketForResale([tokenId, tierPrice], {
        account: buyer.account,
      });

      const listingPrice = await eventTicket.read.listingPrices([tokenId]);
      expect(listingPrice).to.equal(tierPrice);
    });

    it("Should reject listing at different price", async function () {
      const wrongPrice = tierPrice + parseEther("0.1");

      await expect(
        eventTicket.write.listTicketForResale([tokenId, wrongPrice], {
          account: buyer.account,
        })
      ).to.be.rejected;
    });

    it("Should reject listing from non-owner", async function () {
      await expect(
        eventTicket.write.listTicketForResale([tokenId, tierPrice], {
          account: buyer2.account,
        })
      ).to.be.rejected;
    });

    it("Should allow buying resale ticket", async function () {
      await eventTicket.write.listTicketForResale([tokenId, tierPrice], {
        account: buyer.account,
      });

      await eventTicket.write.buyResaleTicket([tokenId], {
        account: buyer2.account,
        value: tierPrice,
      });

      const newOwner = await eventTicket.read.ownerOf([tokenId]);
      expect(newOwner.toLowerCase()).to.equal(
        buyer2.account.address.toLowerCase()
      );
    });

    it("Should clear listing after purchase", async function () {
      await eventTicket.write.listTicketForResale([tokenId, tierPrice], {
        account: buyer.account,
      });

      await eventTicket.write.buyResaleTicket([tokenId], {
        account: buyer2.account,
        value: tierPrice,
      });

      const listingPrice = await eventTicket.read.listingPrices([tokenId]);
      expect(listingPrice).to.equal(0n);
    });

    it("Should allow owner to cancel listing", async function () {
      await eventTicket.write.listTicketForResale([tokenId, tierPrice], {
        account: buyer.account,
      });

      await eventTicket.write.cancelListing([tokenId], {
        account: buyer.account,
      });

      const listingPrice = await eventTicket.read.listingPrices([tokenId]);
      expect(listingPrice).to.equal(0n);
    });

    it("Should reject buying unlisted ticket", async function () {
      await expect(
        eventTicket.write.buyResaleTicket([tokenId], {
          account: buyer2.account,
          value: tierPrice,
        })
      ).to.be.rejected;
    });

    it("Should reject listing used ticket", async function () {
      const accessCode = "SECRET123";
      const codeHash = keccak256(stringToHex(accessCode));

      await eventManagement.write.setVenueAccessCode([0n, codeHash], {
        account: organizer.account,
      });

      await eventManagement.write.authorizeVenueStaff([0n, accessCode], {
        account: venueStaff.account,
      });

      await eventTicket.write.markAsUsed([tokenId, 0n], {
        account: venueStaff.account,
      });

      await expect(
        eventTicket.write.listTicketForResale([tokenId, tierPrice], {
          account: buyer.account,
        })
      ).to.be.rejected;
    });
  });

  describe("Refund Mechanism", function () {
    let tokenId: bigint;
    let tierPrice: bigint;

    beforeEach(async function () {
      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];
      await createTestEvent(tierInputs);

      const tier = await eventManagement.read.getTier([0n, 0n]);
      tierPrice = tier.price;

      const [tokenIds] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
        account: buyer.account,
        value: tierPrice,
      });

      tokenId = tokenIds[0];
    });

    it("Should allow refund claim for cancelled event", async function () {
      await eventManagement.write.cancelEvent([0n], {
        account: organizer.account,
      });

      if (!(hre as any).viem) {
        (hre as any).viem = await import("../scripts/viem-shim").then((m) =>
          m.createViemShim(hre)
        );
      }
      const publicClient = await (hre as any).viem.getPublicClient();
      const balanceBefore = await publicClient.getBalance(
        buyer.account.address
      );

      await eventTicket.write.claimRefund([tokenId], {
        account: buyer.account,
      });

      const balanceAfter = await publicClient.getBalance(buyer.account.address);

      expect(balanceAfter).to.be.greaterThan(balanceBefore);
    });

    it("Should burn ticket after refund", async function () {
      await eventManagement.write.cancelEvent([0n], {
        account: organizer.account,
      });

      await eventTicket.write.claimRefund([tokenId], {
        account: buyer.account,
      });

      await expect(eventTicket.read.ownerOf([tokenId])).to.be.rejected;
    });

    it("Should reject refund for active event", async function () {
      await expect(
        eventTicket.write.claimRefund([tokenId], {
          account: buyer.account,
        })
      ).to.be.rejected;
    });

    it("Should reject double refund claim", async function () {
      await eventManagement.write.cancelEvent([0n], {
        account: organizer.account,
      });

      await eventTicket.write.claimRefund([tokenId], {
        account: buyer.account,
      });

      await expect(
        eventTicket.write.claimRefund([tokenId], {
          account: buyer.account,
        })
      ).to.be.rejected;
    });

    it("Should reject refund claim from non-owner", async function () {
      await eventManagement.write.cancelEvent([0n], {
        account: organizer.account,
      });

      await expect(
        eventTicket.write.claimRefund([tokenId], {
          account: buyer2.account,
        })
      ).to.be.rejected;
    });

    it("Should emit RefundClaimed event", async function () {
      await eventManagement.write.cancelEvent([0n], {
        account: organizer.account,
      });

      if (!(hre as any).viem) {
        (hre as any).viem = await import("../scripts/viem-shim").then((m) =>
          m.createViemShim(hre)
        );
      }
      const publicClient = await (hre as any).viem.getPublicClient();
      const balanceBefore = await publicClient.getBalance(
        buyer.account.address
      );

      const tx = await eventTicket.write.claimRefund([tokenId], {
        account: buyer.account,
      });

      await publicClient.waitForTransaction(tx.hash || tx);
      const events = await (eventTicket as any).contract.queryFilter(
        (eventTicket as any).contract.filters.RefundClaimed()
      );

      expect(events.length).to.be.greaterThan(0);
    });
  });

  describe("Ticket Verification", function () {
    let tokenId: bigint;

    beforeEach(async function () {
      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];
      await createTestEvent(tierInputs);

      const tier = await eventManagement.read.getTier([0n, 0n]);
      const [tokenIds] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
        account: buyer.account,
        value: tier.price,
      });

      tokenId = tokenIds[0];

      const accessCode = "SECRET123";
      const codeHash = keccak256(stringToHex(accessCode));

      await eventManagement.write.setVenueAccessCode([0n, codeHash], {
        account: organizer.account,
      });

      await eventManagement.write.authorizeVenueStaff([0n, accessCode], {
        account: venueStaff.account,
      });
    });

    it("Should allow authorized venue staff to mark ticket as used", async function () {
      await eventTicket.write.markAsUsed([tokenId, 0n], {
        account: venueStaff.account,
      });

      const [, , , , isUsed] = await eventTicket.read.getTicketDetails([
        tokenId,
      ]);
      expect(isUsed).to.be.true;
    });

    it("Should reject unauthorized staff from marking ticket", async function () {
      await expect(
        eventTicket.write.markAsUsed([tokenId, 0n], {
          account: buyer2.account,
        })
      ).to.be.rejected;
    });

    it("Should reject marking ticket for wrong event", async function () {
      await expect(
        eventTicket.write.markAsUsed([tokenId, 1n], {
          account: venueStaff.account,
        })
      ).to.be.rejected;
    });

    it("Should prevent double-use of ticket", async function () {
      await eventTicket.write.markAsUsed([tokenId, 0n], {
        account: venueStaff.account,
      });

      await expect(
        eventTicket.write.markAsUsed([tokenId, 0n], {
          account: venueStaff.account,
        })
      ).to.be.rejected;
    });

    it("Should emit TicketVerified event", async function () {
      const publicClient = await hre.viem.getPublicClient();

      const hash = await eventTicket.write.markAsUsed([tokenId, 0n], {
        account: venueStaff.account,
      });

      await publicClient.waitForTransactionReceipt({ hash });
      const events = await eventTicket.getEvents.TicketVerified();

      expect(events.length).to.be.greaterThan(0);
    });
  });

  describe("Get Ticket Details", function () {
    it("Should return correct ticket details for standing tier", async function () {
      const tierInputs = [
        {
          name: "Standing",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];
      await createTestEvent(tierInputs);

      const tier = await eventManagement.read.getTier([0n, 0n]);
      const [tokenIds] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
        account: buyer.account,
        value: tier.price,
      });

      const [eventId, tierId, seat, owner, isUsed] =
        await eventTicket.read.getTicketDetails([tokenIds[0]]);

      expect(eventId).to.equal(0n);
      expect(tierId).to.equal(0n);
      expect(seat).to.equal("");
      expect(owner.toLowerCase()).to.equal(buyer.account.address.toLowerCase());
      expect(isUsed).to.be.false;
    });

    it("Should return correct ticket details for seated tier", async function () {
      const tierInputs = [
        {
          name: "VIP",
          tierType: 1,
          price: parseEther("2"),
          capacity: 0n,
          seats: ["A1", "A2", "A3"],
        },
      ];
      await createTestEvent(tierInputs);

      const tier = await eventManagement.read.getTier([0n, 0n]);
      const [tokenIds, seats] = await eventTicket.write.purchaseTickets(
        [0n, 0n, 1n],
        {
          account: buyer.account,
          value: tier.price,
        }
      );

      const [eventId, tierId, seat, owner, isUsed] =
        await eventTicket.read.getTicketDetails([tokenIds[0]]);

      expect(eventId).to.equal(0n);
      expect(tierId).to.equal(0n);
      expect(seat).to.equal(seats[0]);
      expect(owner.toLowerCase()).to.equal(buyer.account.address.toLowerCase());
      expect(isUsed).to.be.false;
    });
  });

  describe("Token URI", function () {
    it("Should return empty string when no metadata set", async function () {
      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];
      await createTestEvent(tierInputs);

      const tier = await eventManagement.read.getTier([0n, 0n]);
      const [tokenIds] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
        account: buyer.account,
        value: tier.price,
      });

      const uri = await eventTicket.read.tokenURI([tokenIds[0]]);
      expect(uri).to.equal("");
    });

    it("Should return IPFS URI when metadata set", async function () {
      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];
      await createTestEvent(tierInputs);

      const tier = await eventManagement.read.getTier([0n, 0n]);
      const [tokenIds] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
        account: buyer.account,
        value: tier.price,
      });

      const metadataHash = "QmTest123";
      await eventTicket.write.setMetadataHash([tokenIds[0], metadataHash], {
        account: deployer.account,
      });

      const uri = await eventTicket.read.tokenURI([tokenIds[0]]);
      expect(uri).to.equal(`ipfs://${metadataHash}`);
    });
  });

  describe("Pause/Unpause", function () {
    it("Should allow admin to pause contract", async function () {
      await eventTicket.write.pause({ account: deployer.account });

      const paused = await eventTicket.read.paused();
      expect(paused).to.be.true;
    });

    it("Should prevent purchasing when paused", async function () {
      const tierInputs = [
        {
          name: "Regular",
          tierType: 0,
          price: parseEther("1"),
          capacity: 100n,
          seats: [],
        },
      ];
      await createTestEvent(tierInputs);

      await eventTicket.write.pause({ account: deployer.account });

      const tier = await eventManagement.read.getTier([0n, 0n]);

      await expect(
        eventTicket.write.purchaseTickets([0n, 0n, 1n], {
          account: buyer.account,
          value: tier.price,
        })
      ).to.be.rejected;
    });
  });
});
