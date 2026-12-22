import { getRentContract } from "../contracts/rentContract";

async function getWritableContract(provider, account) {
  if (!account) {
    throw new Error("Connect your wallet first.");
  }

  const contract = await getRentContract(provider);
  const signer = await provider.getSigner(account);
  const signerAddress = await signer.getAddress();

  if (signerAddress.toLowerCase() !== account.toLowerCase()) {
    throw new Error("Wallet account mismatch.");
  }

  return contract.connect(signer);
}

export async function lockDeposit(provider, account) {
  const contract = await getWritableContract(
    provider,
    account
  );

  const deposit = await contract.deposit();

  const transaction = await contract.lockDeposit({
    value: deposit,
  });

  return transaction;
}

export async function payRent(provider, account) {
  const contract = await getWritableContract(
    provider,
    account
  );

  const monthlyRent = await contract.monthlyRent();

  const transaction = await contract.payRent({
    value: monthlyRent,
  });

  return transaction;
}

export async function raiseDispute(provider, account) {
  const contract = await getWritableContract(
    provider,
    account
  );

  return await contract.raiseDispute();
}

export async function resolveDispute(
  provider,
  account,
  landlordAmount
) {
  const contract = await getWritableContract(
    provider,
    account
  );

  return await contract.resolveDispute(landlordAmount);
}

export async function endContract(provider, account) {
  const contract = await getWritableContract(
    provider,
    account
  );

  return await contract.endContract();
}