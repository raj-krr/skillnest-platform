import { Router } from "express";
import {
  enroll,
  listAllAdmin,
  myEnrollments,
  removeAdmin,
  unenroll,
  updateProgress,
} from "../controllers/enrollment.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  enrollmentIdParamSchema,
  enrollSchema,
  updateProgressSchema,
} from "../validators/enrollment.validator.js";

const router = Router();

router.use(requireAuth);

router.get("/admin/all", requireRole("admin"), listAllAdmin);
router.delete("/admin/:id", requireRole("admin"), validate(enrollmentIdParamSchema), removeAdmin);

router.get("/my", myEnrollments);
router.post("/", validate(enrollSchema), enroll);
router.patch("/:id/progress", validate(updateProgressSchema), updateProgress);
router.delete("/:id", validate(enrollmentIdParamSchema), unenroll);

export default router;
