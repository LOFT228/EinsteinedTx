const KNOWN_PROGRAMS: Record<string, string> = {
  "11111111111111111111111111111111": "System Program",
  TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA: "SPL Token",
  TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb: "Token-2022",
  ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL:
    "Associated Token Account Program",
  ComputeBudget111111111111111111111111111111: "Compute Budget Program",
  "JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4": "Jupiter v6",
  JUP4Fb2cqiRUcaTHdrPC8h2gNsA2ETXiPDD33WcGuJB: "Jupiter v4",
  whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc: "Orca Whirlpool",
  "9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP": "Orca Swap v2",
  "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8": "Raydium AMM",
  CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK: "Raydium CLMM",
  LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo: "Meteora DLMM",
  metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s: "Metaplex Token Metadata",
  auth9SigNpDKz4sJJ1DfCTuZrZNSAgh9sFD3rboVmgg: "Metaplex Authorization",
  cndy3Z4yapfJBmearMhi7SoxoFosrZHuRMsTGCpiEF3: "Metaplex Candy Machine v2",
  Guard1JwRhJkVH6XZhzoYxeBVQe872VH6QggF4BWmS9g: "Metaplex Candy Guard",
  MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr: "SPL Memo",
  Memo1UhkJBfCR6MNB1fEjXXJoKXBzmJpCVXAi5boyVe: "SPL Memo (Legacy)",
  vau1zxA2LbssAUEF7Gpw91zMM1LvXrvpzJtmZ58rPsn: "Marinade Finance",
  MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD: "Marinade Native Staking",
  srmqPvymJeFKQ4zGQed1GFppgkRHL9kaELCbyksJtPX: "Serum DEX v3",
  PhoeNiXZ8ByJGLkxNfZRnkUfjvmuYqLR89jjFHGqdXY: "Phoenix",
  DjVE6JNiYqPL2QXyCUUh8rNjHrbz9hXHNYt99MQ59qw1: "Orca Token Swap",
  SSwpkEEcbUqx4vtoEByFjSkhKdCT862DNVb52nZg1UZ: "Saber Stable Swap",
  So1endDq2YkqhipRh3WViPa8hFMqgVQKP5174hMrPO5: "Solend",
  MFv2hWf31Z9kbCa1snEPYctwafyhdvnV7FZnsebVacA: "Marginfi",
  "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P": "Pump.fun",
};

export function resolveProgramName(programId: string): string | undefined {
  return KNOWN_PROGRAMS[programId];
}

export function getAllKnownPrograms(): Record<string, string> {
  return { ...KNOWN_PROGRAMS };
}
