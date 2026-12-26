"use client";

import { createCourseProgress } from "@/lib/courses/progress";

// All language editions of a lesson share its completion and review history.
export const tracker = createCourseProgress(() => window);
