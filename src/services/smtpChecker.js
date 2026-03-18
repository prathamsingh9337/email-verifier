import net from "net";
import { SMTP_PORT, SMTP_TIMEOUT, HELO_DOMAIN, MAIL_FROM } from "../config/config.js";

export function checkSMTP(mxHost, email) {
  return new Promise((resolve) => {
    const socket = net.createConnection(SMTP_PORT, mxHost);

    socket.setTimeout(SMTP_TIMEOUT);

    socket.on("connect", () => {
      socket.write(`HELO ${HELO_DOMAIN}\r\n`);
      socket.write(`MAIL FROM:<${MAIL_FROM}>\r\n`);
      socket.write(`RCPT TO:<${email}>\r\n`);
    });

    socket.on("data", (data) => {
      const res = data.toString();

      if (res.includes("250")) {
        resolve({ status: "valid", sub: "mailbox_exists" });
      } else if (res.includes("550")) {
        resolve({ status: "invalid", sub: "mailbox_does_not_exist" });
      } else if (res.includes("450")) {
        resolve({ status: "unknown", sub: "greylisted" });
      }

      socket.end();
    });

    socket.on("timeout", () => {
      resolve({ status: "unknown", sub: "connection_timeout" });
      socket.destroy();
    });

    socket.on("error", (err) => {
      resolve({ status: "unknown", sub: "connection_error", error: err.message });
    });
  });
}