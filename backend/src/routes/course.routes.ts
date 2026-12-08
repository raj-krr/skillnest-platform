import { Router } from "express";
import { create, getOne, list, remove, update } from "../controllers/course.controller.js";
import { optionalAuth, requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  courseIdParamSchema,
  createCourseSchema,
  listCoursesQuerySchema,
  updateCourseSchema,
} from "../validators/course.validator.js";

const router = Router();

router.get("/", optionalAuth, validate(listCoursesQuerySchema), list);
router.get("/:id", validate(courseIdParamSchema), getOne);

router.post("/", requireAuth, requireRole("admin"), validate(createCourseSchema), create);
router.put("/:id", requireAuth, requireRole("admin"), validate(updateCourseSchema), update);
router.delete("/:id", requireAuth, requireRole("admin"), validate(courseIdParamSchema), remove);

export default router;
