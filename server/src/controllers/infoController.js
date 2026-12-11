import { APP_INFO } from '../utils/appMeta.js';

/**
 * Returns static application configuration metadata (fixed subjects, grading scale).
 */
export function getAppInfo(req, res) {
  res.status(200).json({
    success: true,
    data: APP_INFO,
  });
}
