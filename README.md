# idena-approved-ads

A convenient way of extracting approved ads from the Idena network. Much of the code is extracted from https://github.com/idena-network/idena-web and prepared for the specific task of gathering the approved ads from the Idena Network.

## Installation and Usage

This library is published in the NPM registry and can be installed using any compatible package manager.

Installation:
```sh
npm install idena-approved-ads --save
```

Usage:
```
import { IdenaApprovedAds } from 'idena-approved-ads';

const client = new IdenaApprovedAds({ idenaNodeUrl: 'url', idenaNodeApiKey: 'key' });

const approvedAds = await client.getApprovedAds();
```
