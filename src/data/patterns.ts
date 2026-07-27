import type { FailurePattern } from "@/types";

export const failurePatterns: FailurePattern[] = [
  {
    id: "insufficient-token-balance",
    name: "Insufficient Token Balance",
    category: "token-balance",
    description:
      "The source token account does not have enough tokens to complete the transfer or swap.",
    typicalLogFragments: [
      "custom program error: 0x1",
      "insufficient funds",
      "Error: Instruction: Transfer",
    ],
    likelyPrograms: ["SPL Token", "Token-2022"],
    fixSummary: "Verify token balance before sending. Fund the account or reduce the transfer amount.",
    confidenceRange: [0.7, 0.95],
  },
  {
    id: "insufficient-sol-fees",
    name: "Insufficient SOL for Fees",
    category: "token-balance",
    description:
      "The fee payer wallet does not have enough SOL to cover the transaction fee.",
    typicalLogFragments: ["insufficient lamports", "Transfer: insufficient"],
    likelyPrograms: ["System Program"],
    fixSummary: "Fund the wallet with SOL. Check minimum balance for rent exemption.",
    confidenceRange: [0.7, 0.95],
  },
  {
    id: "account-not-initialized",
    name: "Account Not Initialized",
    category: "account-init",
    description:
      "A token account required by the instruction has not been created or initialized yet.",
    typicalLogFragments: [
      "custom program error: 0x3",
      "account not initialized",
      "uninitialized account",
    ],
    likelyPrograms: ["SPL Token", "Token-2022", "Associated Token Account Program"],
    fixSummary: "Create and initialize the token account or ATA before use.",
    confidenceRange: [0.6, 0.95],
  },
  {
    id: "invalid-ata",
    name: "Invalid Associated Token Account",
    category: "account-init",
    description:
      "Attempted to create an ATA that already exists, or the ATA derivation is wrong.",
    typicalLogFragments: [
      "an account with the same address already exists",
      "associated_token_account",
    ],
    likelyPrograms: ["Associated Token Account Program"],
    fixSummary: "Use getOrCreateAssociatedTokenAccount or createAssociatedTokenAccountIdempotent.",
    confidenceRange: [0.5, 0.9],
  },
  {
    id: "missing-signer",
    name: "Missing Required Signer",
    category: "signer-authority",
    description:
      "The transaction is missing a signature from a required authority.",
    typicalLogFragments: [
      "missing required signature",
      "signature verification failed",
    ],
    likelyPrograms: [],
    fixSummary: "Ensure all required keypairs sign the transaction.",
    confidenceRange: [0.7, 0.95],
  },
  {
    id: "account-owner-mismatch",
    name: "Account Owner Mismatch",
    category: "signer-authority",
    description:
      "An account is not owned by the expected program.",
    typicalLogFragments: [
      "owner does not match",
      "custom program error: 0x4",
      "provided owner is not allowed",
    ],
    likelyPrograms: ["SPL Token"],
    fixSummary: "Verify the account owner matches the program that is trying to use it.",
    confidenceRange: [0.5, 0.92],
  },
  {
    id: "blockhash-expired",
    name: "Blockhash Expired",
    category: "expired-transaction",
    description:
      "The recent blockhash used in the transaction has expired. Transactions are only valid for ~60-90 seconds.",
    typicalLogFragments: [
      "blockhash not found",
      "block height exceeded",
      "BlockhashNotFound",
    ],
    likelyPrograms: [],
    fixSummary: "Fetch a fresh blockhash right before sending. Consider durable nonces for long-lived transactions.",
    confidenceRange: [0.75, 0.95],
  },
  {
    id: "slippage-exceeded",
    name: "Slippage Tolerance Exceeded",
    category: "slippage",
    description:
      "The swap output amount fell below the minimum specified by your slippage setting.",
    typicalLogFragments: [
      "slippage",
      "exceeds desired",
      "too little received",
      "amount out below minimum",
      "custom program error: 0x1771",
    ],
    likelyPrograms: ["Jupiter v6", "Raydium AMM", "Orca Whirlpool", "Meteora DLMM"],
    fixSummary: "Increase slippage tolerance or get a fresher quote.",
    confidenceRange: [0.6, 0.95],
  },
  {
    id: "anchor-constraint-violation",
    name: "Program Constraint Violation",
    category: "program-constraint",
    description:
      "An Anchor #[account] constraint check failed (has_one, constraint, seeds, etc).",
    typicalLogFragments: [
      "constraint was violated",
      "has_one constraint was violated",
      "ConstraintRaw",
      "ConstraintHasOne",
    ],
    likelyPrograms: [],
    fixSummary: "Check all account constraints in the program. Verify PDA derivation, authority, and has_one fields.",
    confidenceRange: [0.55, 0.95],
  },
  {
    id: "discriminator-mismatch",
    name: "Account Discriminator Mismatch",
    category: "program-constraint",
    description:
      "The account's 8-byte discriminator doesn't match what the program expects. Usually means wrong account type.",
    typicalLogFragments: [
      "account discriminator mismatch",
      "AccountDiscriminatorMismatch",
      "custom program error: 0xbbf",
    ],
    likelyPrograms: [],
    fixSummary: "Ensure the correct account type is passed. Verify IDL matches deployed program.",
    confidenceRange: [0.6, 0.92],
  },
  {
    id: "invalid-instruction-data",
    name: "Invalid Instruction Data",
    category: "invalid-instruction",
    description:
      "The instruction data could not be deserialized by the program.",
    typicalLogFragments: [
      "invalid instruction data",
      "failed to deserialize",
      "instruction data too small",
    ],
    likelyPrograms: [],
    fixSummary: "Verify instruction data encoding. Check IDL version matches the deployed program.",
    confidenceRange: [0.6, 0.92],
  },
  {
    id: "missing-account-keys",
    name: "Missing Account Keys",
    category: "missing-account",
    description:
      "The instruction requires more account keys than were provided.",
    typicalLogFragments: [
      "not enough account keys",
      "an account required by the instruction is missing",
    ],
    likelyPrograms: [],
    fixSummary: "Include all required accounts in the instruction. Check PDA seeds and derivation.",
    confidenceRange: [0.65, 0.92],
  },
  {
    id: "not-rent-exempt",
    name: "Account Not Rent Exempt",
    category: "missing-account",
    description:
      "An account doesn't have enough lamports to be rent-exempt.",
    typicalLogFragments: ["not rent exempt", "insufficient funds for rent"],
    likelyPrograms: ["System Program"],
    fixSummary: "Allocate enough lamports using getMinimumBalanceForRentExemption.",
    confidenceRange: [0.7, 0.9],
  },
  {
    id: "compute-budget-exceeded",
    name: "Compute Budget Exceeded",
    category: "compute-budget",
    description:
      "The transaction consumed more compute units than the budget allows.",
    typicalLogFragments: [
      "computational budget exceeded",
      "exceeded CUs meter",
      "program failed to complete",
    ],
    likelyPrograms: ["Compute Budget Program"],
    fixSummary: "Request more compute units with ComputeBudgetProgram.setComputeUnitLimit.",
    confidenceRange: [0.6, 0.92],
  },
  {
    id: "custom-program-error",
    name: "Custom Program Error",
    category: "custom-program-error",
    description:
      "The program returned a custom error code. Meaning depends on the specific program.",
    typicalLogFragments: ["custom program error: 0x"],
    likelyPrograms: [],
    fixSummary: "Look up the error code in the program source, IDL, or documentation.",
    confidenceRange: [0.3, 0.7],
  },
];
