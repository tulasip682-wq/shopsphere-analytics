const app = require("./_backend/server");

module.exports = (req, res) => {
  if (req.query && req.query.__path) {
    const targetPath = Array.isArray(req.query.__path)
      ? req.query.__path[0]
      : req.query.__path;
    const params = new URLSearchParams(req.query);
    params.delete("__path");
    const qs = params.toString();
    req.url = targetPath + (qs ? `?${qs}` : "");
  }
  return app(req, res);
};
