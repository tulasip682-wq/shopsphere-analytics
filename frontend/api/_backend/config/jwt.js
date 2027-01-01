function getJwtSecret() {
  return process.env.JWT_SECRET || "shopsphere-dev-secret";
}

module.exports = { getJwtSecret };
