import type { NextFunction, Request, RequestHandler, Response } from 'express';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function createOriginProtectionMiddleware(
  allowedOrigins: ReadonlySet<string>,
): RequestHandler {
  return (request: Request, response: Response, next: NextFunction): void => {
    if (SAFE_METHODS.has(request.method)) {
      next();
      return;
    }

    const origin = request.get('origin');
    const fetchSite = request.get('sec-fetch-site');

    if (origin && !allowedOrigins.has(origin)) {
      response.status(403).json({
        statusCode: 403,
        message: 'Origen de petición no permitido',
        error: 'Forbidden',
      });

      return;
    }

    if (
      !origin &&
      fetchSite &&
      fetchSite !== 'same-origin' &&
      fetchSite !== 'none'
    ) {
      response.status(403).json({
        statusCode: 403,
        message: 'Origen de petición no permitido',
        error: 'Forbidden',
      });

      return;
    }

    next();
  };
}
