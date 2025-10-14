const express = require("express");
const { authenticate, authorize } = require("../middleware/auth");

function buildCrudRouter(Model, options = {}) {
  const router = express.Router();
  const { readRoles = ["Employee", "HR", "Admin"], writeRoles = ["HR", "Admin"] } = options;

  router.get("/", authenticate, authorize(...readRoles), async (req, res, next) => {
    try {
      const items = await Model.find();
      res.json(items);
    } catch (e) {
      next(e);
    }
  });

  router.post("/", authenticate, authorize(...writeRoles), async (req, res, next) => {
    try {
      const created = await Model.create(req.body);
      res.status(201).json(created);
    } catch (e) {
      next(e);
    }
  });

  router.put("/:id", authenticate, authorize(...writeRoles), async (req, res, next) => {
    try {
      const updated = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(updated);
    } catch (e) {
      next(e);
    }
  });

  router.patch("/:id", authenticate, authorize(...writeRoles), async (req, res, next) => {
    try {
      const updated = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(updated);
    } catch (e) {
      next(e);
    }
  });

  router.delete("/:id", authenticate, authorize(...writeRoles), async (req, res, next) => {
    try {
      await Model.findByIdAndDelete(req.params.id);
      res.json({ id: req.params.id });
    } catch (e) {
      next(e);
    }
  });

  return router;
}

module.exports = { buildCrudRouter };



