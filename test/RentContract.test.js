
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture, time } = require("@nomicfoundation/hardhat-network-helpers");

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

    describe("Deposit Locking", function () {

        it("Should allow the tenant to lock the correct deposit", async function () {
            const { rentContract, tenant, deposit } =
                await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            expect(await rentContract.depositLocked())
                .to.equal(true);

            expect(
                await ethers.provider.getBalance(
                    await rentContract.getAddress()
                )
            ).to.equal(deposit);
        });

        it("Should reject deposit locking by unauthorized users", async function () {
            const { rentContract, outsider, deposit } =
                await loadFixture(deployRentContractFixture);

            await expect(
                rentContract.connect(outsider).lockDeposit({
                    value: deposit
                })
            ).to.be.revertedWith("Only tenant can lock deposit");
        });

        it("Should reject an incorrect deposit amount", async function () {
            const { rentContract, tenant, deposit } =
                await loadFixture(deployRentContractFixture);

            await expect(
                rentContract.connect(tenant).lockDeposit({
                    value: deposit - 1n
                })
            ).to.be.revertedWith("Incorrect deposit amount");
        });

        it("Should prevent the deposit from being locked twice", async function () {
            const { rentContract, tenant, deposit } =
                await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await expect(
                rentContract.connect(tenant).lockDeposit({
                    value: deposit
                })
            ).to.be.revertedWith("Deposit already locked");
        });

    });

    describe("Rent Payment", function () {

        it("Should allow the tenant to pay the correct rent", async function () {
            const { rentContract, tenant, monthlyRent } =
                await loadFixture(deployRentContractFixture);

            await expect(
                rentContract.connect(tenant).payRent({
                    value: monthlyRent
                })
            ).not.to.be.reverted;
        });

        it("Should transfer the rent to the landlord", async function () {
            const { rentContract, tenant, landlord, monthlyRent } =
                await loadFixture(deployRentContractFixture);

            await expect(
                rentContract.connect(tenant).payRent({
                    value: monthlyRent
                })
            ).to.changeEtherBalance(landlord, monthlyRent);
        });

        it("Should reject rent payments from unauthorized users", async function () {
            const { rentContract, outsider, monthlyRent } =
                await loadFixture(deployRentContractFixture);

            await expect(
                rentContract.connect(outsider).payRent({
                    value: monthlyRent
                })
            ).to.be.revertedWith("Only tenant can pay rent");
        });

        it("Should reject an incorrect rent amount", async function () {
            const { rentContract, tenant, monthlyRent } =
                await loadFixture(deployRentContractFixture);

            await expect(
                rentContract.connect(tenant).payRent({
                    value: monthlyRent - 1n
                })
            ).to.be.revertedWith("Incorrect rent amount");
        });

    });

    describe("Dispute Management", function () {

        it("Should allow the landlord to raise a dispute", async function () {
            const { rentContract, landlord, tenant, deposit } =
                await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await rentContract.connect(landlord).raiseDispute();

            expect(await rentContract.disputeRaised())
                .to.equal(true);
        });

        it("Should allow the tenant to raise a dispute", async function () {
            const { rentContract, tenant, deposit } =
                await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await rentContract.connect(tenant).raiseDispute();

            expect(await rentContract.disputeRaised())
                .to.equal(true);
        });

        it("Should reject disputes from unauthorized users", async function () {
            const { rentContract, tenant, outsider, deposit } =
                await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await expect(
                rentContract.connect(outsider).raiseDispute()
            ).to.be.revertedWith("Not authorized");
        });

        it("Should reject disputes when the deposit is not locked", async function () {
            const { rentContract, tenant } =
                await loadFixture(deployRentContractFixture);

            await expect(
                rentContract.connect(tenant).raiseDispute()
            ).to.be.revertedWith("Deposit is not locked");
        });

        it("Should only allow the arbitrator to resolve a dispute", async function () {
            const { rentContract, landlord, tenant, deposit } =
                await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await rentContract.connect(tenant).raiseDispute();

            await expect(
                rentContract.connect(landlord).resolveDispute(deposit)
            ).to.be.revertedWith("Only arbitrator can resolve");
        });

        it("Should distribute the deposit correctly after dispute resolution", async function () {
            const {
                rentContract,
                landlord,
                tenant,
                arbitrator,
                deposit
            } = await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await rentContract.connect(tenant).raiseDispute();

            const landlordAmount = ethers.parseEther("0.5");
            const tenantAmount = deposit - landlordAmount;

            await expect(
                rentContract.connect(arbitrator)
                    .resolveDispute(landlordAmount)
            ).to.changeEtherBalances(
                [landlord, tenant],
                [landlordAmount, tenantAmount]
            );

            expect(await rentContract.disputeRaised())
                .to.equal(false);

            expect(await rentContract.contractActive())
                .to.equal(false);

            expect(await rentContract.depositLocked())
                .to.equal(false);

            expect(
                await ethers.provider.getBalance(
                    await rentContract.getAddress()
                )
            ).to.equal(0n);
        });

    });

    describe("Contract Termination", function () {

        it("Should prevent termination before the contract duration ends", async function () {
            const { rentContract } =
                await loadFixture(deployRentContractFixture);

            await expect(
                rentContract.endContract()
            ).to.be.revertedWith("Duration not over");
        });

        it("Should allow termination after the contract duration ends", async function () {
            const { rentContract, durationMonths } =
                await loadFixture(deployRentContractFixture);

            await time.increase(
                Number(durationMonths) * 30 * 24 * 60 * 60
            );

            await rentContract.endContract();

            expect(await rentContract.contractActive())
                .to.equal(false);
        });

        it("Should return the full deposit to the tenant", async function () {
            const { rentContract, tenant, deposit, durationMonths } =
                await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await time.increase(
                Number(durationMonths) * 30 * 24 * 60 * 60
            );

            await expect(
                rentContract.endContract()
            ).to.changeEtherBalance(tenant, deposit);

            expect(
                await ethers.provider.getBalance(
                    await rentContract.getAddress()
                )
            ).to.equal(0n);
        });

        it("Should prevent termination while a dispute is active", async function () {
            const { rentContract, tenant, deposit, durationMonths } =
                await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await rentContract.connect(tenant).raiseDispute();

            await time.increase(
                Number(durationMonths) * 30 * 24 * 60 * 60
            );

            await expect(
                rentContract.endContract()
            ).to.be.revertedWith(
                "Dispute raised, waiting for arbitrator"
            );
        });

        it("Should prevent the contract from being terminated twice", async function () {
            const { rentContract, durationMonths } =
                await loadFixture(deployRentContractFixture);

            await time.increase(
                Number(durationMonths) * 30 * 24 * 60 * 60
            );

            await rentContract.endContract();

            await expect(
                rentContract.endContract()
            ).to.be.revertedWith("Contract already ended");
        });

    });

    describe("Security & Edge Cases", function () {

        it("Should prevent deposit locking after contract termination", async function () {
            const {
                rentContract,
                tenant,
                deposit,
                durationMonths
            } = await loadFixture(deployRentContractFixture);

            await time.increase(
                Number(durationMonths) * 30 * 24 * 60 * 60
            );

            await rentContract.endContract();

            expect(await rentContract.contractActive())
                .to.equal(false);

            await expect(
                rentContract.connect(tenant).lockDeposit({
                    value: deposit
                })
            ).to.be.revertedWith("Contract is not active");
        });

    });

        it("Should prevent disputes after contract termination", async function () {
            const {
                rentContract,
                tenant,
                deposit,
                durationMonths
            } = await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            await time.increase(
                Number(durationMonths) * 30 * 24 * 60 * 60
            );

            await rentContract.endContract();

            expect(await rentContract.contractActive())
                .to.equal(false);

            await expect(
                rentContract.connect(tenant).raiseDispute()
            ).to.be.revertedWith("Contract is not active");
        });

        it("Should reject a zero tenant address", async function () {
            const { arbitrator, monthlyRent, deposit, durationMonths } =
                await loadFixture(deployRentContractFixture);

            const RentContract =
                await ethers.getContractFactory("RentContract");

            await expect(
                RentContract.deploy(
                    ethers.ZeroAddress,
                    arbitrator.address,
                    monthlyRent,
                    deposit,
                    durationMonths
                )
            ).to.be.revertedWith("Invalid tenant address");
        });

        it("Should reject a zero arbitrator address", async function () {
            const { tenant, monthlyRent, deposit, durationMonths } =
                await loadFixture(deployRentContractFixture);

            const RentContract =
                await ethers.getContractFactory("RentContract");

            await expect(
                RentContract.deploy(
                    tenant.address,
                    ethers.ZeroAddress,
                    monthlyRent,
                    deposit,
                    durationMonths
                )
            ).to.be.revertedWith("Invalid arbitrator address");
        });

        it("Should reject zero monthly rent", async function () {
            const { tenant, arbitrator, deposit, durationMonths } =
                await loadFixture(deployRentContractFixture);

            const RentContract =
                await ethers.getContractFactory("RentContract");

            await expect(
                RentContract.deploy(
                    tenant.address,
                    arbitrator.address,
                    0,
                    deposit,
                    durationMonths
                )
            ).to.be.revertedWith("Rent must be greater than zero");
        });

        it("Should reject zero deposit", async function () {
            const { tenant, arbitrator, monthlyRent, durationMonths } =
                await loadFixture(deployRentContractFixture);

            const RentContract =
                await ethers.getContractFactory("RentContract");

            await expect(
                RentContract.deploy(
                    tenant.address,
                    arbitrator.address,
                    monthlyRent,
                    0,
                    durationMonths
                )
            ).to.be.revertedWith("Deposit must be greater than zero");
        });

        it("Should reject zero contract duration", async function () {
            const { tenant, arbitrator, monthlyRent, deposit } =
                await loadFixture(deployRentContractFixture);

            const RentContract =
                await ethers.getContractFactory("RentContract");

            await expect(
                RentContract.deploy(
                    tenant.address,
                    arbitrator.address,
                    monthlyRent,
                    deposit,
                    0
                )
            ).to.be.revertedWith("Duration must be greater than zero");
        });

        it("Should unlock the deposit after contract termination", async function () {
            const {
                rentContract,
                tenant,
                deposit,
                durationMonths
            } = await loadFixture(deployRentContractFixture);

            await rentContract.connect(tenant).lockDeposit({
                value: deposit
            });

            expect(await rentContract.depositLocked())
                .to.equal(true);

            await time.increase(
                Number(durationMonths) * 30 * 24 * 60 * 60
            );

            await rentContract.endContract();

            expect(await rentContract.depositLocked())
                .to.equal(false);
        });

});


