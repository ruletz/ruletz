# Overview

Crypto Technical Comparison — metric definitions, empirically weighted technical security methodology, and delisting log (94 active assets, 30 Dec 2026 snapshot).

Request a coin: [request@ruletz.com](mailto:request@ruletz.com) if you want a missing asset added.

 [../index.html](../) · Per-asset sources: [index.html](./) · Machine-readable dataset: [data.json](./data.json).

---

## What Each Metric Means

**Cryptocurrency**  
Asset and ticker symbol. Host-chain tokens (ERC-20, SPL, TRC-20, Jettons) inherit their settlement layer's consensus metrics while being evaluated independently on contract controls and accessibility. Fraudulent or unverifiable projects are delisted rather than mixed with technical specifications.

**TPS**  
Demonstrated or maximum recorded network throughput in transactions per second (or stated operational capacity where peak telemetry is unpublished), measuring what the chain can actually handle rather than idle 1-hour demand.

**Max Theoretical TPS**  
Upper architectural or benchmark throughput ceiling under ideal conditions (sharding, parallel execution, or lab stress tests). Weighted heavier than current peak (70% vs 30%) and normalized directly via `value / max` against the live dataset maximum, with no diminishing returns.

**Fees ($)**  
Typical cost to execute a standard transfer, standardized into **USD per transaction** at 30 Dec 2026 reference prices so all networks share a single unit (percentage-based payment processors are evaluated on a standard $100 transfer baseline, with native gas/fee formulas preserved in tooltips and per-asset notes).

**Energy (kWh/tx)**  
Electricity consumed per transaction in kilowatt-hours, sourced from CCRI MiCA marginal sustainability disclosures (Dec 2026) and network power estimates.

**Finality (s)**  
Time in seconds until a transaction is settled/realised. On blockchains, settlement and irreversibility coincide; on fiat card networks, interbank/merchant settlement takes 1–5 business days while chargeback reversals remain open for 120–180 days. Normalized directly relative to the live dataset `[min, max]` (`min → 1.0`, `max → 0.0`), with no diminishing returns.

**Fault Tolerance**  
Maximum share of adversarial hashpower, stake, or validator quorum the consensus protocol can withstand before safety or liveness breaks (e.g., 51% for PoW, 33% for BFT PoS, 20% of UNL for XRPL).

**Validators / Hashrate**  
Active consensus security base protecting the ledger — total mining hashrate for Proof-of-Work networks, active validator or stake-pool count for Proof-of-Stake chains, or sequencer + L1 settlement for rollups.

**Accessibility (`0.00–1.00`)**  
Ecosystem availability across six pillars — Major Exchanges top 25 by volume (25%), Popular Wallets top 20 (20%), Significant DeFi top 30 by TVL or fiat merchant reach (20%), Established Standards (15%), Major Bridge Protocols (10%), and Transaction Cost Parity (10%). Weighted lower in the final score and applied primarily as an availability multiplier (`0.90 + 0.10 × A`).

**Protection (`X out of 100`)**  
Purely technical protocol security across 10 empirically weighted threat vectors calibrated from Chainalysis/Immunefi loss data, OWASP Smart Contract risks, and NIST FIPS 203–205 post-quantum timelines (with PQC weighted at 2/100). Normalized directly via `value / max` (paired with `Fault Tolerance / max` and safety multiplier `0.72 + 0.28 × S`), with no diminishing returns.

**Privacy (`X out of 100`)**  
Common-sense 6-item privacy score applied equally to every crypto and fiat rail: **Sender / Graph Unlinkability (`25`)**, **Receiver / Address Unlinkability (`25`)**, **Amount & Balance Confidentiality (`25`)**, **Default Privacy Enforcement (`10`)**, **KYC-Free & No-Operator Surveillance (`10`)**, and **Network & IP Metadata Obfuscation (`5`)**. Weighted as a core pillar (`16%`) in `Score` via direct relative normalization (`privacy / max(privacy)`), with no diminishing returns.

**Source**  
Direct link to the protocol's primary whitepaper, yellow paper, technical specification, or official network rulebook.

**Comment**  
Concise summary of consensus architecture, execution model, recent protocol upgrades, or host-chain relationship.

**Price**  
Live USD market quote (updated from the price feed, falling back to the 30 Dec 2026 reference snapshot; public equity share price for Visa, Mastercard, PayPal, and American Express).

**Price Discrepancy**  
Percentage difference between Corrected Price and current market Price (`(Score / AvgScore) − 1`). Not financial advice.

**Corrected Price**  
Experimental relative-valuation indicator scaling current market Price by the asset's Score relative to the dataset average (`Corrected Price = Price × (Score / AvgScore)`). Not financial advice.

**Score (`0–100`)**  
Relative-first weighted score with **no diminishing returns**. Every metric is first normalized directly against the dataset's live `min` and `max` (`value / max` for higher-is-better metrics; `[min, max]` log-relative for lower-is-better metrics), with **Protection** (10 items) and **Privacy** (6 items) weighted internally before `value / max`. Those relative values are then weighted (`23%` TPS, `22%` Security, `17%` Finality, `16%` Privacy, `10%` Fees in USD, `7%` Energy, `5%` Accessibility) and multiplied by `SafetyMult (0.72 + 0.28 × Security)` and `AvailMult (0.90 + 0.10 × Accessibility)`.

---

## Empirically Weighted Technical Protection Methodology (`100` Points)

Weights are calibrated against empirical Web3 loss distributions (Chainalysis & Immunefi annual security reports, OWASP Smart Contract Top 10) and NIST's post-quantum cryptography transition timeline (FIPS 203–205):

1. **Access Control, Admin Keys & Freeze Resistance (`18 / 100`)** — Absence of privileged mint/pause/blacklist/upgrade admin keys or single-operator freeze/censorship power (~40–50% of all crypto losses stem from key & access-control compromises — Chainalysis/Immunefi).
2. **Smart-Contract / VM & Logic Surface (`16 / 100`)** — Simplicity and battle-tested safety of execution logic (~89% of on-chain DeFi code exploits target smart-contract/protocol logic & oracle dependencies — Immunefi/OWASP).
3. **51% / Majority Consensus Cost (`15 / 100`)** — Economic hashpower or staked-capital cost (plus slashing) required to hijack consensus and rewrite ledger state.
4. **Finality, Double-Spend & Reversal Resistance (`14 / 100`)** — Technical irreversibility once settled: deterministic BFT finality or deep PoW work vs. shallow reorg windows or 120–180d chargeback clawbacks.
5. **Validator / Sequencer Decentralization & Sybil (`12 / 100`)** — Permissionless node participation and Nakamoto distribution vs. single L2 sequencers, small PoA/DPoS committees, or single corporate switches.
6. **Network DoS / Spam, Eclipse/BGP & Uptime (`9 / 100`)** — Resilience against P2P flooding, eclipse/routing attacks, zero-fee spam exhaustion, and unplanned mainnet halts.
7. **Native Settlement vs. Bridge / Custodial Exposure (`6 / 100`)** — Direct native L1 settlement vs. reliance on cross-chain lock-and-mint bridges, multisig relayers, or off-chain custodians.
8. **MEV & Ordering Manipulation Resistance (`4 / 100`)** — Resistance to front-running, sandwich attacks, and toxic block-builder ordering extraction.
9. **Client Diversity & Classical Cryptography (`4 / 100`)** — Multiple independent consensus/execution node implementations (mitigating monoculture bugs) and battle-tested classical primitives.
10. **Post-Quantum Readiness (NIST PQC) (`2 / 100`)** — Mainnet post-quantum cryptography readiness. Weighted at 2% (0% of historical losses; CRQC estimated 10–15 yrs out in the 2030s, per NIST FIPS 203–205 transition timeline).

---

## Delisted / Excluded Assets

Fraud and unverifiable claims are distinct from technical architecture specifications. The following assets were excluded from the active comparison table, with their audit trail preserved here:

- **WhiteRock (WHITE)** (*Confirmed fraud / exit-scam tie-in — delisted from technical comparison*): On-chain investigations led by ZachXBT (June 2025) linked WhiteRock Finance and its founder Ildar Ilham (@XBT_Prometheus) directly to the $30M ZKasino exit scam. Law enforcement in the United Arab Emirates arrested Ilham on 3 July 2025 for extradition to the Netherlands on fraud charges, and follow-up disclosures in August 2025 debunked fabricated 'dead engineer' claims. Centralized exchanges delisted WHITE, DEX liquidity pools were drained, the project website went offline, and holders' tokens became untradeable/worthless. Because fraud is distinct from technical protocol specifications, WHITE is excluded from the comparison table. *(Sources: ZachXBT on-chain disclosures (Jun–Aug 2025) · UAE arrest & Dutch extradition reports (Jul 2025))*
- **The Cash Network (TCN)** (*Unverified / dead project — delisted from technical comparison*): Audit on 30–31 December 2026 found no working official website, public codebase, block explorer, security audit, or CoinGecko/CoinMarketCap market listing for 'The Cash Network (TCN)'. Because none of its claimed technical specifications can be independently verified on-chain, it is excluded from the comparison table. *(Sources: 30 Dec 2026 verification audit (no live explorer, repository, or aggregator listing))*
