import hre from "hardhat";
import { arrayify, hexConcat, toUtf8Bytes, keccak256 } from "ethers";

export function createViemShim(hreInstance: any) {
  const { ethers } = hreInstance as any;

  function normalizeArgs(args: any[]) {
    // viem style passes a single array as first argument (e.g. [0n, 1n])
    if (Array.isArray(args) && args.length === 1 && Array.isArray(args[0]))
      return args[0];
    return args;
  }

  async function getWalletClients() {
    const signers = await ethers.getSigners();
    return signers.map((s: any) => ({
      account: { address: s.address },
      // viem signMessage({ message: { raw } }) signature
      signMessage: async ({ message }: { message: { raw: string } }) => {
        const raw = message?.raw;
        if (!raw) {
          throw new Error("signMessage requires { message: { raw } }");
        }
        return s.signMessage(arrayify(raw));
      },
      // convenience direct signer
      signer: s,
    }));
  }

  async function deployContract(name: string, args: any[] = []) {
    const factory = await ethers.getContractFactory(name);
    const contract = await factory.deploy(...(args ?? []));
    // Wait until deployed
    if (typeof contract.waitForDeployment === "function") {
      await contract.waitForDeployment();
    } else if (typeof contract.deployed === "function") {
      await contract.deployed();
    }

    const wrapper: any = {
      address:
        (contract as any).target ??
        (contract as any).address ??
        (await contract.getAddress?.()) ??
        null,
      contract,
      read: {},
      write: {},
    };

    // Proxy read/write so tests that use viem.read.FN and viem.write.FN work
    wrapper.read = new Proxy(
      {},
      {
        get(_, prop: string) {
          return async function (args?: any) {
            const params = normalizeArgs([args]);
            return (contract as any)[prop](...(params ?? []));
          };
        },
      }
    );

    wrapper.write = new Proxy(
      {},
      {
        get(_, prop: string) {
          return async function (args?: any, opts?: any) {
            const params = normalizeArgs([args]);
            let signer = undefined;
            if (opts && opts.account && opts.account.address) {
              signer = await ethers.provider
                .getSigner(opts.account.address)
                .catch(() => undefined);
            }
            const tx = signer
              ? await contract.connect(signer)[prop](...(params ?? []))
              : await contract[prop](...(params ?? []));
            return tx;
          };
        },
      }
    );

    return wrapper;
  }

  async function getPublicClient() {
    return ethers.provider;
  }

  return {
    getWalletClients,
    deployContract,
    getPublicClient,
    // small helpers that mirror viem utils used in tests
    encodePacked(types: string[], values: any[]) {
      const parts: string[] = types
        .map((t, i) => {
          const v = values[i];
          if (t.startsWith("uint") || t.startsWith("int")) {
            const hex = BigInt(v).toString(16);
            return "0x" + hex.padStart(64, "0");
          }
          if (t === "string") {
            return toUtf8Bytes(String(v));
          }
          // fallback: assume already bytes/hex
          return v;
        })
        .map((p: any) =>
          typeof p === "string"
            ? p
            : Buffer.from(p).toString("hex").startsWith("0x")
              ? p
              : ethers.hexlify(p)
        );
    },
    keccak256: (data: string) => keccak256(arrayify(data)),
  };
}
