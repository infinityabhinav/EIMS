import crypto from "crypto";

const canonicalAnswers = (answers) => {
  if (!Array.isArray(answers)) return "[]";
  return JSON.stringify(
    [...answers]
      .map((a) => ({ questionId: String(a.questionId), selectedAnswer: String(a.selectedAnswer) }))
      .sort((a, b) => a.questionId.localeCompare(b.questionId))
  );
};

export const computeResultHash = ({ studentId, examId, marks, timestamp, previousHash, answers }) => {
  const payload = `${studentId}|${examId}|${marks}|${new Date(timestamp).toISOString()}|${previousHash}|${canonicalAnswers(answers)}`;
  return crypto.createHash("sha256").update(payload).digest("hex");
};

export const computeQuestionHash = ({ examId, question, options, correctAnswer, timestamp, previousHash }) => {
  const payload = `${examId}|${question}|${JSON.stringify(options)}|${correctAnswer}|${new Date(timestamp).toISOString()}|${previousHash}`;
  return crypto.createHash("sha256").update(payload).digest("hex");
};

export const encryptText = (text, key) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", crypto.createHash("sha256").update(key).digest(), iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return `${iv.toString("hex")}:${encrypted}`;
};

export const decryptText = (payload, key) => {
  const [ivHex, encrypted] = payload.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", crypto.createHash("sha256").update(key).digest(), iv);
  let text = decipher.update(encrypted, "hex", "utf8");
  text += decipher.final("utf8");
  return text;
};
