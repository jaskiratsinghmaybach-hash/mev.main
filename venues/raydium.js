// venues/raydium.js

const { PublicKey } = require('@solana/web3.js');
const tokens = require('../tokens/tokens');

module.exports = {

    name: "Raydium",
    fee: 0.0025,
    priority: "high",
    description: "Raydium AMM V4 liquidity pool",

    pool: tokens.WIF_POOL,

    async fetchPrice(connection) {

        try {

            const poolKey = new PublicKey(this.pool);
            const accountInfo = await connection.getAccountInfo(poolKey);

            if (!accountInfo || !accountInfo.data) {
                console.error('[RAYDIUM] No account data');
                return null;
            }

            if (accountInfo.data.length < 448) {
                console.error('[RAYDIUM] Invalid pool layout');
                return null;
            }

            const baseReserve = accountInfo.data.readBigUint64LE(432);
            const quoteReserve = accountInfo.data.readBigUint64LE(440);

            if (baseReserve === 0n) return null;

            const solAmount = Number(quoteReserve) / 1e9;
            const wifAmount = Number(baseReserve) / 1e6;

            const price = solAmount / wifAmount;

            return price;

        } catch (err) {

            console.error(`[RAYDIUM_ERROR] ${err.message}`);
            return null;

        }

    }

};