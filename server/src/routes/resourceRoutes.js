import express from "express";
import { createResource, deleteResource, listResources, resourceRules, updateResource } from "../controllers/resourceController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

router.get("/", listResources);
router.post("/", protect, authorize("admin"), resourceRules, validateRequest, createResource);
router.patch("/:id", protect, authorize("admin"), updateResource);
router.delete("/:id", protect, authorize("admin"), deleteResource);

export default router;
