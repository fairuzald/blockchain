import { expect } from "chai";
import hre from "hardhat";
import { parseEther, keccak256, stringToHex, encodePacked } from "viem";

describe("Integration Tests - Full Event Flow", function () {
    let priceOracle: any;
    let eventManagement: any;
    let eventTicket: any;
    let deployer: any;
    let oracleSigner: any;
    let organizer: any;
    let buyer1: any;
    let buyer2: any;
    let buyer3: any;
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

    beforeEach(async function () {
        [deployer, oracleSigner, organizer, buyer1, buyer2, buyer3, venueStaff] =
        if (!(hre as any).viem) {
            (hre as any).viem = await import("../scripts/viem-shim").then((m) => m.createViemShim(hre));
        }

        [deployer, oracleSigner, organizer, user] = await (hre as any).viem.getWalletClients();

        priceOracle = await (hre as any).viem.deployContract("PriceOracle", [
            oracleSigner.account.address,
        ]);

        eventManagement = await (hre as any).viem.deployContract("EventManagement", [
            priceOracle.address,
        ]);

        eventTicket = await (hre as any).viem.deployContract("EventTicket", [
            eventManagement.address,
        ]);

        await eventManagement.write.setTicketContract([eventTicket.address], {
            account: deployer.account,
        });

        const ORGANIZER_ROLE = keccak256(stringToHex("ORGANIZER_ROLE"));
        await eventManagement.write.grantRole([ORGANIZER_ROLE, organizer.account.address], {
            account: deployer.account,
        });
    });

    describe("Complete Event Lifecycle", function () {
        it("Should handle full event flow: create → buy → verify → withdraw", async function () {
            const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
            const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400 * 7);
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

            const eventId = 0n;
            const tierId = 0n;

            const tier = await eventManagement.read.getTier([eventId, tierId]);
            const expectedPrice = basePrice + (basePrice * 10n) / 100n;
            expect(tier.price).to.equal(expectedPrice);

            const accessCode = "VENUE_SECRET";
            const codeHash = keccak256(stringToHex(accessCode));
            await eventManagement.write.setVenueAccessCode([eventId, codeHash], {
                account: organizer.account,
            });

            await eventManagement.write.authorizeVenueStaff([eventId, accessCode], {
                account: venueStaff.account,
            });

            const [tokenIds1] = await eventTicket.write.purchaseTickets([eventId, tierId, 3n], {
                account: buyer1.account,
                value: tier.price * 3n,
            });

            const [tokenIds2] = await eventTicket.write.purchaseTickets([eventId, tierId, 2n], {
                account: buyer2.account,
                value: tier.price * 2n,
            });

            const updatedTier = await eventManagement.read.getTier([eventId, tierId]);
            expect(updatedTier.sold).to.equal(5n);

            await eventTicket.write.markAsUsed([tokenIds1[0], eventId], {
                account: venueStaff.account,
            });

            const [, , , , isUsed] = await eventTicket.read.getTicketDetails([tokenIds1[0]]);
            expect(isUsed).to.be.true;

            await hre.network.provider.send("evm_increaseTime", [86400 * 8]);
            await hre.network.provider.send("evm_mine");

            if (!(hre as any).viem) {
                (hre as any).viem = await import("../scripts/viem-shim").then((m) => m.createViemShim(hre));
            }
            const publicClient = await (hre as any).viem.getPublicClient();
            const balanceBefore = await publicClient.getBalance(organizer.account.address);

            await eventManagement.write.withdrawFunds([eventId], {
                account: organizer.account,
            });

            const balanceAfter = await publicClient.getBalance(organizer.account.address);

            expect(balanceAfter).to.be.greaterThan(balanceBefore);
        });

        it("Should handle hybrid event with multiple tiers", async function () {
            const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
            const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

            const tierInputs = [
                {
                    name: "VIP Seated",
                    tierType: 1,
                    price: parseEther("2"),
                    capacity: 0n,
                    seats: ["A1", "A2", "A3", "A4", "A5"],
                },
                {
                    name: "Regular Seated",
                    tierType: 1,
                    price: parseEther("1"),
                    capacity: 0n,
                    seats: ["B1", "B2", "B3", "B4", "B5"],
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
            expect(event.tierCount).to.equal(3n);
            expect(event.totalCapacity).to.equal(510n);

            const vipTier = await eventManagement.read.getTier([0n, 0n]);
            const [vipTokenIds, vipSeats] = await eventTicket.write.purchaseTickets([0n, 0n, 2n], {
                account: buyer1.account,
                value: vipTier.price * 2n,
            });

            expect(vipSeats.length).to.equal(2);
            expect(vipSeats[0]).to.not.equal("");
            expect(vipSeats[1]).to.not.equal("");

            const standingTier = await eventManagement.read.getTier([0n, 2n]);
            const [standingTokenIds, standingSeats] = await eventTicket.write.purchaseTickets(
                [0n, 2n, 5n],
                {
                    account: buyer2.account,
                    value: standingTier.price * 5n,
                }
            );

            expect(standingSeats.length).to.equal(5);
            for (const seat of standingSeats) {
                expect(seat).to.equal("");
            }

            const updatedEvent = await eventManagement.read.getEvent([0n]);
            expect(updatedEvent.totalSold).to.equal(7n);
        });

        it("Should handle event cancellation and refunds", async function () {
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

            const tier = await eventManagement.read.getTier([0n, 0n]);

            const [tokenIds1] = await eventTicket.write.purchaseTickets([0n, 0n, 2n], {
                account: buyer1.account,
                value: tier.price * 2n,
            });

            const [tokenIds2] = await eventTicket.write.purchaseTickets([0n, 0n, 3n], {
                account: buyer2.account,
                value: tier.price * 3n,
            });

            await eventManagement.write.cancelEvent([0n], {
                account: organizer.account,
            });

            const event = await eventManagement.read.getEvent([0n]);
            expect(event.isCancelled).to.be.true;

            const publicClient = await hre.viem.getPublicClient();
            const buyer1BalanceBefore = await publicClient.getBalance({
                address: buyer1.account.address,
            });

            await eventTicket.write.claimRefund([tokenIds1[0]], {
                account: buyer1.account,
            });

            const buyer1BalanceAfter = await publicClient.getBalance({
                address: buyer1.account.address,
            });

            expect(buyer1BalanceAfter).to.be.greaterThan(buyer1BalanceBefore);

            await expect(eventTicket.read.ownerOf([tokenIds1[0]])).to.be.rejected;
        });

        it("Should handle ticket resale flow", async function () {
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

            const tier = await eventManagement.read.getTier([0n, 0n]);

            const [tokenIds] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
                account: buyer1.account,
                value: tier.price,
            });

            const tokenId = tokenIds[0];

            const owner1 = await eventTicket.read.ownerOf([tokenId]);
            expect(owner1.toLowerCase()).to.equal(buyer1.account.address.toLowerCase());

            await eventTicket.write.listTicketForResale([tokenId, tier.price], {
                account: buyer1.account,
            });

            const listingPrice = await eventTicket.read.listingPrices([tokenId]);
            expect(listingPrice).to.equal(tier.price);

            await eventTicket.write.buyResaleTicket([tokenId], {
                account: buyer2.account,
                value: tier.price,
            });

            const owner2 = await eventTicket.read.ownerOf([tokenId]);
            expect(owner2.toLowerCase()).to.equal(buyer2.account.address.toLowerCase());

            const clearedListing = await eventTicket.read.listingPrices([tokenId]);
            expect(clearedListing).to.equal(0n);
        });

        it("Should prevent scalping - reject higher resale price", async function () {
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

            const tier = await eventManagement.read.getTier([0n, 0n]);

            const [tokenIds] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
                account: buyer1.account,
                value: tier.price,
            });

            const scalpingPrice = tier.price * 2n;

            await expect(
                eventTicket.write.listTicketForResale([tokenIds[0], scalpingPrice], {
                    account: buyer1.account,
                })
            ).to.be.rejected;
        });

        it("Should handle complex scenario: buy → list → cancel listing → use ticket", async function () {
            const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
            const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

            const tierInputs = [
                {
                    name: "VIP",
                    tierType: 1,
                    price: parseEther("2"),
                    capacity: 0n,
                    seats: ["A1", "A2", "A3"],
                },
            ];

            await eventManagement.write.createEvent(
                ["ipfs://venue", futureDate, tierInputs, oracleData],
                { account: organizer.account }
            );

            const tier = await eventManagement.read.getTier([0n, 0n]);

            const [tokenIds, seats] = await eventTicket.write.purchaseTickets([0n, 0n, 1n], {
                account: buyer1.account,
                value: tier.price,
            });

            const tokenId = tokenIds[0];
            const seat = seats[0];

            expect(seat).to.not.equal("");

            await eventTicket.write.listTicketForResale([tokenId, tier.price], {
                account: buyer1.account,
            });

            let listingPrice = await eventTicket.read.listingPrices([tokenId]);
            expect(listingPrice).to.equal(tier.price);

            await eventTicket.write.cancelListing([tokenId], {
                account: buyer1.account,
            });

            listingPrice = await eventTicket.read.listingPrices([tokenId]);
            expect(listingPrice).to.equal(0n);

            const accessCode = "VENUE_ACCESS";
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

            const [, , , , isUsed] = await eventTicket.read.getTicketDetails([tokenId]);
            expect(isUsed).to.be.true;
        });

        it("Should track sold tickets correctly across multiple purchases", async function () {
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

            const tier = await eventManagement.read.getTier([0n, 0n]);

            await eventTicket.write.purchaseTickets([0n, 0n, 5n], {
                account: buyer1.account,
                value: tier.price * 5n,
            });

            let updatedTier = await eventManagement.read.getTier([0n, 0n]);
            expect(updatedTier.sold).to.equal(5n);

            await eventTicket.write.purchaseTickets([0n, 0n, 3n], {
                account: buyer2.account,
                value: tier.price * 3n,
            });

            updatedTier = await eventManagement.read.getTier([0n, 0n]);
            expect(updatedTier.sold).to.equal(8n);

            await eventTicket.write.purchaseTickets([0n, 0n, 7n], {
                account: buyer3.account,
                value: tier.price * 7n,
            });

            updatedTier = await eventManagement.read.getTier([0n, 0n]);
            expect(updatedTier.sold).to.equal(15n);

            const event = await eventManagement.read.getEvent([0n]);
            expect(event.totalSold).to.equal(15n);
        });
    });

    describe("Edge Cases and Error Scenarios", function () {
        it("Should prevent purchasing tickets after event date passed", async function () {
            const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
            const nearFutureDate = BigInt(Math.floor(Date.now() / 1000) + 10);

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
                ["ipfs://venue", nearFutureDate, tierInputs, oracleData],
                { account: organizer.account }
            );

            await hre.network.provider.send("evm_increaseTime", [20]);
            await hre.network.provider.send("evm_mine");

            const tier = await eventManagement.read.getTier([0n, 0n]);

            await expect(
                eventTicket.write.purchaseTickets([0n, 0n, 1n], {
                    account: buyer1.account,
                    value: tier.price,
                })
            ).to.be.rejected;
        });

        it("Should prevent withdrawing funds before grace period", async function () {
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

            const tier = await eventManagement.read.getTier([0n, 0n]);

            await eventTicket.write.purchaseTickets([0n, 0n, 5n], {
                account: buyer1.account,
                value: tier.price * 5n,
            });

            await hre.network.provider.send("evm_increaseTime", [86400]);
            await hre.network.provider.send("evm_mine");

            await expect(
                eventManagement.write.withdrawFunds([0n], {
                    account: organizer.account,
                })
            ).to.be.rejected;
        });

        it("Should prevent buying more tickets than tier capacity", async function () {
            const oracleData = await createValidOracleData(10n, "DKI_Jakarta");
            const futureDate = BigInt(Math.floor(Date.now() / 1000) + 86400);

            const tierInputs = [
                {
                    name: "Limited",
                    tierType: 0,
                    price: parseEther("1"),
                    capacity: 10n,
                    seats: [],
                },
            ];

            await eventManagement.write.createEvent(
                ["ipfs://venue", futureDate, tierInputs, oracleData],
                { account: organizer.account }
            );

            const tier = await eventManagement.read.getTier([0n, 0n]);

            await eventTicket.write.purchaseTickets([0n, 0n, 8n], {
                account: buyer1.account,
                value: tier.price * 8n,
            });

            await expect(
                eventTicket.write.purchaseTickets([0n, 0n, 5n], {
                    account: buyer2.account,
                    value: tier.price * 5n,
                })
            ).to.be.rejected;

            await eventTicket.write.purchaseTickets([0n, 0n, 2n], {
                account: buyer2.account,
                value: tier.price * 2n,
            });

            const updatedTier = await eventManagement.read.getTier([0n, 0n]);
            expect(updatedTier.sold).to.equal(10n);
        });
    });
});
