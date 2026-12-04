
const normalizePakistanMobile = (mobile) => {
  if (!mobile) return null;

  let digits = String(mobile).replace(/\D/g, "");

  // Remove international prefix 0092
  if (digits.startsWith("0092")) {
    digits = digits.slice(4);
  }
  // Remove international prefix 92
  else if (digits.startsWith("92")) {
    digits = digits.slice(2);
  }
  // Remove local starting zero
  else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  // Validate 10 digits starting with 3
  if (!/^3\d{9}$/.test(digits)) {
    return null;
  }

  // Return standard Pakistani mobile format
  return `+92${digits}`;
};

module.exports = normalizePakistanMobile;
