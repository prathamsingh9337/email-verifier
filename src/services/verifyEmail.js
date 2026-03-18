import validator from "validator";
import { getMXRecords } from "./dnsLookup.js";
import { checkSMTP } from "./smtpChecker.js";
import { getDidYouMean } from "../utils/didYouMean.js";
import { RESULT, RESULT_CODE } from "../utils/constants.js";

export async function verifyEmail(email) {
  const startTime = Date.now();

  const result = {
    email,
    result: RESULT.UNKNOWN,
    resultcode: RESULT_CODE.UNKNOWN,
    subresult: "",
    domain: "",
    mxRecords: [],
    executiontime: 0,
    error: null,
    timestamp: new Date().toISOString(),
  };

  try {
    // 1. Syntax check
    if (!email || !validator.isEmail(email)) {
      result.result = RESULT.INVALID;
      result.resultcode = RESULT_CODE.INVALID;
      result.subresult = "invalid_syntax";
      return result;
    }

    // 2. Typo detection
    const suggestion = getDidYouMean(email);
    if (suggestion) {
      result.result = RESULT.INVALID;
      result.resultcode = RESULT_CODE.INVALID;
      result.subresult = "typo_detected";
      result.didyoumean = suggestion;
      return result;
    }

    // 3. Domain extract
    const domain = email.split("@")[1];
    result.domain = domain;

    // 4. MX lookup
    const mxRecords = await getMXRecords(domain);
    result.mxRecords = mxRecords.map(mx => mx.exchange);

    // 5. SMTP check
    const smtpRes = await checkSMTP(mxRecords[0].exchange, email);

    result.result = smtpRes.status;
    result.subresult = smtpRes.sub;

    if (smtpRes.status === RESULT.VALID) {
      result.resultcode = RESULT_CODE.VALID;
    } else if (smtpRes.status === RESULT.INVALID) {
      result.resultcode = RESULT_CODE.INVALID;
    }

    if (smtpRes.error) result.error = smtpRes.error;

  } catch (err) {
    result.error = err.message;
  }

  result.executiontime = ((Date.now() - startTime) / 1000).toFixed(2);

  return result;
}