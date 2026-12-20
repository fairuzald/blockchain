import hre from "hardhat";

async function main() {
  console.log("HRE keys:", Object.keys(hre));
  console.log("HRE.viem exists?", !!(hre as any).viem);
  console.log("HRE.ethers exists?", !!(hre as any).ethers);

  if (!(hre as any).viem) {
    (hre as any).viem = await import("./viem-shim").then((m) =>
      m.createViemShim(hre)
    );
  }

  if ((hre as any).viem) {
    console.log("Viem methods:", Object.keys((hre as any).viem));
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
