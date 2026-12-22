
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("RentContract", function () {

    async function deployRentContractFixture() {
        const [landlord, tenant, arbitrator, outsider] =
            await ethers.getSigners();

        const monthlyRent = ethers.parseEther("1");
        const deposit = ethers.parseEther("2");
        const durationMonths = 12;

        const RentContract = await ethers.getContractFactory("RentContract");

        const rentContract = await RentContract.deploy(
            tenant.address,
            arbitrator.address,
            monthlyRent,
            deposit,
            durationMonths
        );

        await rentContract.waitForDeployment();

        return {
            rentContract,
            landlord,
            tenant,
            arbitrator,
            outsider,
            monthlyRent,
            deposit,
            durationMonths
        };
    }

    describe("Deployment", function () {

        it("Should set the correct landlord", async function () {
            const { rentContract, landlord } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.landlord())
                .to.equal(landlord.address);
        });

        it("Should set the correct tenant", async function () {
            const { rentContract, tenant } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.tenant())
                .to.equal(tenant.address);
        });

        it("Should set the correct arbitrator", async function () {
            const { rentContract, arbitrator } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.arbitrator())
                .to.equal(arbitrator.address);
        });

        it("Should set the correct monthly rent", async function () {
            const { rentContract, monthlyRent } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.monthlyRent())
                .to.equal(monthlyRent);
        });

        it("Should set the correct deposit", async function () {
            const { rentContract, deposit } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.deposit())
                .to.equal(deposit);
        });

        it("Should set the correct contract duration", async function () {
            const { rentContract, durationMonths } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.durationMonths())
                .to.equal(durationMonths);
        });

        it("Should activate the contract on deployment", async function () {
            const { rentContract } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.contractActive())
                .to.equal(true);
        });

        it("Should initialise the deposit as unlocked", async function () {
            const { rentContract } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.depositLocked())
                .to.equal(false);
        });

        it("Should initialise the contract without a dispute", async function () {
            const { rentContract } =
                await loadFixture(deployRentContractFixture);

            expect(await rentContract.disputeRaised())
                .to.equal(false);
        });

    });

});
