import { APP_INFO } from '../utils/appMeta.js';

/**
 * Returns server health status and runtime metadata.
 */
export function getHealth(req, res) {
  res.status(200).json({
    status: 'ok',
    service: APP_INFO.name,
    version: APP_INFO.version,
    storageMode: APP_INFO.storageMode,
    databaseConnected: false,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}
