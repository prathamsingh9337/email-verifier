import { verifyEmail } from "../services/verifyEmail.js";

describe("Email Verification", () => {

  test("Valid email format", async () => {
    const res = await verifyEmail("test@gmail.com");
    expect(res.email).toBe("test@gmail.com");
  });

  test("Invalid syntax", async () => {
    const res = await verifyEmail("testgmail.com");
    expect(res.result).toBe("invalid");
  });

  test("Empty input", async () => {
    const res = await verifyEmail("");
    expect(res.result).toBe("invalid");
  });

  test("Multiple @", async () => {
    const res = await verifyEmail("a@@gmail.com");
    expect(res.result).toBe("invalid");
  });

  test("Typo detection", async () => {
    const res = await verifyEmail("user@gmial.com");
    expect(res.didyoumean).toBe("user@gmail.com");
  });

});