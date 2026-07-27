import type { Rule } from "@/types";
import { tokenBalanceRules } from "./tokenBalance";
import { accountInitRules } from "./accountInit";
import { signerAuthorityRules } from "./signerAuthority";
import { expiredTransactionRules } from "./expiredTransaction";
import { slippageRules } from "./slippage";
import { programConstraintRules } from "./programConstraint";
import { invalidInstructionRules } from "./invalidInstruction";
import { missingAccountRules } from "./missingAccount";
import { computeBudgetRules } from "./computeBudget";
import { customProgramErrorRules } from "./customProgramError";

export const allRules: Rule[] = [
  ...tokenBalanceRules,
  ...accountInitRules,
  ...signerAuthorityRules,
  ...expiredTransactionRules,
  ...slippageRules,
  ...programConstraintRules,
  ...invalidInstructionRules,
  ...missingAccountRules,
  ...computeBudgetRules,
  ...customProgramErrorRules,
];
