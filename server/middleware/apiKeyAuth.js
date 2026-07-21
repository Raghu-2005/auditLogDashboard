// Gates write endpoints (bulk upload) with a single shared secret.
// Not full user authentication — see README "Technical Decisions" for why
// that's an intentional scope choice for this project.
const apiKeyAuth = (req, res, next) => {
  const providedKey = req.headers['x-api-key'];

  if (!providedKey || providedKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Missing or invalid API key' });
  }

  next();
};

module.exports = apiKeyAuth;
