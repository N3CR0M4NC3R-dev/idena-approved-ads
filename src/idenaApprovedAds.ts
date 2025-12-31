import { getRpcClient, type NodeDetails } from './rpcClient';
import { Profile } from './profile';
import { fetchAdVoting, isApprovedVoting } from './utilsAds';
import { Ad, type AdDetails } from './ad';
import { AdBurnKey } from './adBurnKey';

export type ApprovedAd = AdDetails & {
        cid: string,
        author: string,
        burnAmount: string,
    };

export class IdenaApprovedAds {
    rpcClient: ReturnType<typeof getRpcClient>;
    ads: ApprovedAd[];
    
    constructor(nodeDetails: NodeDetails) {
        this.rpcClient = getRpcClient(nodeDetails);
        this.ads = [];
    }

    public async getApprovedAds() {
        if(this.ads.length) {
            return this.ads;
        }

        try {
            const { result: getBurntCoinsResult } = await this.rpcClient('bcn_burntCoins', []);

            const promises = [];

            for (let index = 0; index < getBurntCoinsResult.length; index++) {
                const burntCoin = getBurntCoinsResult[index];

                const burntCoinWithKeyDecoded = {
                    ...burntCoin,
                    ...AdBurnKey.fromHex(burntCoin.key).burnKey,
                };

                promises.push((async () => {
                    const { result: getIdentityResult } = await this.rpcClient('dna_identity', [burntCoinWithKeyDecoded.address]);

                    if (getIdentityResult.profileHash) {
                        const { result: getProfileResult } = await this.rpcClient('ipfs_get', [getIdentityResult.profileHash]);

                        const { ads } = Profile.fromHex(getProfileResult);

                        const ad = ads.find(({ cid }) => cid === burntCoinWithKeyDecoded.cid);

                        if (ad && ad.contract) {
                            const { result: batchDataResult } = await this.rpcClient('contract_batchReadData', [ad.contract, [
                                { key: 'state', format: 'byte' },
                                { key: 'fact', format: 'hex' },
                                { key: 'result', format: 'byte' },
                            ]]);

                            const voting = fetchAdVoting(ad.contract, batchDataResult);
                            const approvedBurntCoin = isApprovedVoting(voting, ad.cid) ? burntCoinWithKeyDecoded : null;

                            if (approvedBurntCoin) {
                                const { result: getCidResult } = await this.rpcClient('ipfs_get', [ad.cid]);
                                return {
                                    ...Ad.fromHex(getCidResult).details,
                                    cid: ad.cid,
                                    author: ad.author,
                                    burnAmount: burntCoinWithKeyDecoded.amount
                                } as ApprovedAd;
                            }
                        }
                    }
                })());
            }

            this.ads = (await Promise.all(promises)).filter((ad) => !!ad).sort((a, b) => parseInt(b.burnAmount) - parseInt(a.burnAmount));

            return this.ads;
        } catch (error) {
            console.error(error);

            throw error;
        }
    }
}
