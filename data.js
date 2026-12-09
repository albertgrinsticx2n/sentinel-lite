// Sentinel Lite — market dataset (shared with LongTail Sentinel)
// ------------------------------------------------------------
// LIVE SNAPSHOT generated 2026-12-09 14:26 CST from the CoinGecko API
// (/coins/markets, sparkline + 24h change) for all 20 tracked
// assets. Prices, 24h change, volume, market cap, trend and
// volatility are real API values as of the snapshot time.
// liquidityUsd remains a modeled estimate (CoinGecko's markets
// endpoint does not report DEX pool liquidity).
// Data by CoinGecko API. Re-run the connector helper to refresh.
// ------------------------------------------------------------
window.SNAPSHOT_AT = "2026-12-09 14:26 CST";
// ------------------------------------------------------------
window.SAMPLE_TOKENS = [
  // --- Tokenized stocks on Solana (xStocks-style) ---
  { id:"aaplx", symbol:"AAPLx", name:"Apple (Tokenized)", category:"Tokenized Stock", price:353.43, change24h:1.19871, volume24h:3654597, marketCap:12757427, liquidityUsd:4200000, volatility:6.0, mint:"XsaqnP...AAPL", coingeckoId:"apple-xstock", trend:[353.495,351.825,346.203,347.396,346.395,346.084,353.028] },
  { id:"nvdax", symbol:"NVDAx", name:"NVIDIA (Tokenized)", category:"Tokenized Stock", price:128.69, change24h:-3.7255, volume24h:8935302, marketCap:120778439, liquidityUsd:6100000, volatility:19.1, mint:"Xsc9qv...NVDA", coingeckoId:"nvidia-xstock", trend:[153.399,151.487,143.243,134.062,134.107,135.799,129.015] },
  { id:"tslax", symbol:"TSLAx", name:"Tesla (Tokenized)", category:"Tokenized Stock", price:358.68, change24h:-2.76638, volume24h:6761063, marketCap:57989972, liquidityUsd:3800000, volatility:19.3, mint:"XsDoVf...TSLA", coingeckoId:"tesla-xstock", trend:[418.079,424.722,412.227,408.044,409.012,407.553,358.504] },
  { id:"spyx", symbol:"SPYx", name:"S&P 500 ETF (Tokenized)", category:"Tokenized Stock", price:720.11, change24h:-0.46904, volume24h:4437004, marketCap:81615125, liquidityUsd:2900000, volatility:4.5, mint:"Xsv9at...SPYX", coingeckoId:"sp500-xstock", trend:[736.227,738.056,730.376,725.851,725.878,724.868,719.625] },
  { id:"mstrx", symbol:"MSTRx", name:"MicroStrategy (Tokenized)", category:"Tokenized Stock", price:63.95, change24h:-0.99652, volume24h:2155102, marketCap:80473370, liquidityUsd:860000, volatility:37.8, mint:"XsPcxc...MSTR", coingeckoId:"microstrategy-xstock", trend:[83.2365,78.631,69.6213,60.3238,58.4392,65.8434,63.7912] },

  // --- Solana long-tail tokens ---
  { id:"jup", symbol:"JUP", name:"Jupiter", category:"DeFi", price:0.196393, change24h:-3.22919, volume24h:32673292, marketCap:652652687, liquidityUsd:28400000, volatility:37.2, mint:"JUPyiw...jup", coingeckoId:"jupiter-exchange-solana", trend:[0.240988,0.22294,0.228056,0.191417,0.192543,0.21223,0.196465] },
  { id:"pyth", symbol:"PYTH", name:"Pyth Network", category:"Infrastructure", price:0.040489, change24h:-3.09354, volume24h:10620626, marketCap:318834808, liquidityUsd:11200000, volatility:38.8, mint:"HZ1Jov...PYTH", coingeckoId:"pyth-network", trend:[0.0498957,0.0467518,0.0445396,0.039553,0.0394006,0.0418049,0.0404162] },
  { id:"ray", symbol:"RAY", name:"Raydium", category:"DeFi", price:1.17, change24h:-2.85266, volume24h:12163625, marketCap:315947821, liquidityUsd:19800000, volatility:38.7, mint:"4k3Dyj...RAY", coingeckoId:"raydium", trend:[1.353,1.26668,1.24431,1.09096,1.09457,1.23465,1.17056] },
  { id:"jto", symbol:"JTO", name:"Jito", category:"Infrastructure", price:0.152202, change24h:-5.18786, volume24h:9556308, marketCap:84076300, liquidityUsd:9400000, volatility:37.6, mint:"jtojtom...JTO", coingeckoId:"jito-governance-token", trend:[0.230419,0.219277,0.199631,0.16018,0.154562,0.16036,0.15167] },
  { id:"bonk", symbol:"BONK", name:"Bonk", category:"Meme", price:1.89e-06, change24h:-3.0651, volume24h:16426914, marketCap:165771703, liquidityUsd:22100000, volatility:33.4, mint:"DezXAZ...BONK", coingeckoId:"bonk", trend:[2.14429e-06,2.06931e-06,1.99483e-06,1.75726e-06,1.74751e-06,1.93371e-06,1.88603e-06] },
  { id:"wif", symbol:"WIF", name:"dogwifhat", category:"Meme", price:0.117949, change24h:-5.43593, volume24h:26996957, marketCap:117881111, liquidityUsd:18700000, volatility:40.0, mint:"EKpQGS...WIF", coingeckoId:"dogwifcoin", trend:[0.137573,0.134861,0.134632,0.118274,0.120837,0.125534,0.117552] },
  { id:"popcat", symbol:"POPCAT", name:"Popcat", category:"Meme", price:0.0248527, change24h:3.23321, volume24h:4641820, marketCap:24359605, liquidityUsd:7400000, volatility:43.9, mint:"7GCihg...POP", coingeckoId:"popcat", trend:[0.0282639,0.0272473,0.0273394,0.0228568,0.0228096,0.024194,0.024932] },
  { id:"mew", symbol:"MEW", name:"cat in a dogs world", category:"Meme", price:0.00025471, change24h:-1.14058, volume24h:1287071, marketCap:22642521, liquidityUsd:5100000, volatility:32.9, mint:"MEW1gQ...MEW", coingeckoId:"cat-in-a-dogs-world", trend:[0.000304295,0.000293087,0.000288088,0.000242496,0.000251802,0.000262893,0.00025499] },
  { id:"hnt", symbol:"HNT", name:"Helium", category:"Infrastructure", price:0.181142, change24h:-0.92186, volume24h:1501372, marketCap:37483086, liquidityUsd:3600000, volatility:54.7, mint:"hntyVP...HNT", coingeckoId:"helium", trend:[0.205536,0.202414,0.19083,0.184217,0.182559,0.19453,0.181727] },
  { id:"orca", symbol:"ORCA", name:"Orca", category:"DeFi", price:1.028, change24h:-3.74871, volume24h:7790839, marketCap:62521436, liquidityUsd:2800000, volatility:30.0, mint:"orcaE...ORCA", coingeckoId:"orca", trend:[1.25533,1.22962,1.17774,1.04912,1.0547,1.08716,1.02995] },
  { id:"render", symbol:"RENDER", name:"Render (Solana)", category:"AI", price:1.066, change24h:-2.48662, volume24h:20821452, marketCap:593335047, liquidityUsd:13400000, volatility:30.6, mint:"rndriz...RNDR", coingeckoId:"render-token", trend:[1.27895,1.23744,1.20901,1.0528,1.00084,1.0799,1.06392] },
  { id:"drift", symbol:"DRIFT", name:"Drift Protocol", category:"DeFi", price:0.00785862, change24h:3.54833, volume24h:2825231, marketCap:5771543, liquidityUsd:690000, volatility:42.2, mint:"DriFtup...DRFT", coingeckoId:"drift-protocol", trend:[0.010117,0.0101898,0.00932891,0.00700426,0.00677056,0.00736904,0.00784094] },
  { id:"kmno", symbol:"KMNO", name:"Kamino", category:"DeFi", price:0.0187599, change24h:-1.82882, volume24h:4756522, marketCap:115819782, liquidityUsd:420000, volatility:25.5, mint:"KMNo3n...KMNO", coingeckoId:"kamino", trend:[0.0231113,0.0216785,0.0214531,0.0197242,0.0191154,0.0191775,0.0188132] },
  { id:"zbcn", symbol:"ZBCN", name:"Zebec Network", category:"Infrastructure", price:0.00019734, change24h:-0.00693, volume24h:1.13, marketCap:0, liquidityUsd:980000, volatility:6.0, mint:"ZBCNpu...ZBCN", coingeckoId:"zebec-protocol", trend:[0.000194753,0.000194543,0.000194258,0.000197693,0.00019668,0.000198859,0.000197337] },
  { id:"ai16z", symbol:"AI16Z", name:"ai16z (ElizaOS)", category:"AI", price:0.0001959, change24h:-0.87904, volume24h:1338, marketCap:215483, liquidityUsd:2200000, volatility:69.7, mint:"HeLp6N...AI16", coingeckoId:"ai16z", trend:[0.000225245,0.000197999,0.000201417,0.000195142,0.000200432,0.000207009,0.000195466] },
];
