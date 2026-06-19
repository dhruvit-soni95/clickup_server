import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "sonidhruvit7000@gmail.com", // ⚠️ Replace
        pass: "obrlpucoewkhomec",  // ⚠️ Use App Password (not real Gmail password)
      },
  });

export const sendInviteEmail =
  async ({
    email,
    projectName,
    inviteLink,
  }) => {
    await transporter.sendMail({
      from:
        "sonidhruvit7000@gmail.com",
      to: email,
      subject:
        `You've been invited to ${projectName}`,
      html: `
        <h2>Project Invitation</h2>

        <p>
          You have been invited to join
          <strong>${projectName}</strong>
        </p>

        <p>
          Click below to sign up or login:
        </p>

        <a href="${inviteLink}">
          Accept Invitation
        </a>
      `,
    });
  };