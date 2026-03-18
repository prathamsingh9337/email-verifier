import { verifyEmail } from "./services/verifyEmail.js";

const run = async () => {
  const res = await verifyEmail("user@gmial.com");
  console.log(res);
};

run();