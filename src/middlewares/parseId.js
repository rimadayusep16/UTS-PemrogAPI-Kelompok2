function parseId(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      status: "error",
      message: "ID harus berupa bilangan bulat positif",
    });
  }

  req.params.id = id;
  next();
}

module.exports = parseId;