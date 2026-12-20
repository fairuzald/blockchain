import { ethers } from "ethers";

try {
    const val = 7.5;
    const packed = ethers.solidityPackedKeccak256(['uint256'], [val]);
    console.log(`Packed 7.5: ${packed}`);
} catch (e) {
    console.log(`Error packing 7.5: ${e.message}`);
}

try {
    const val = 10.0; // This is just 10 in JS
    const packed = ethers.solidityPackedKeccak256(['uint256'], [val]);
    console.log(`Packed 10.0: ${packed}`);
} catch (e) {
    console.log(`Error packing 10.0: ${e.message}`);
}
