import { Request, Response, NextFunction } from 'express';
import QRCode from 'qrcode';
import * as locationService from '../services/locationService';
import { sendSuccess, sendCreated } from '../utils/responses';

const APP_BASE_URL = process.env.APP_BASE_URL || 'http://localhost:5174';

export async function getLocations(req: Request, res: Response, next: NextFunction) {
  try {
    const locations = await locationService.listLocations(
      req.user!.role,
      req.user!.assignedHostel,
    );
    sendSuccess(res, locations);
  } catch (err) {
    next(err);
  }
}

// Public endpoint — no auth required; returns only display-safe fields
export async function getLocationByCode(req: Request, res: Response, next: NextFunction) {
  try {
    const location = await locationService.getLocationByCode(req.params.code);
    sendSuccess(res, location);
  } catch (err) {
    next(err);
  }
}

export async function createLocation(req: Request, res: Response, next: NextFunction) {
  try {
    const location = await locationService.createLocation(req.body, req.user!.userId);
    sendCreated(res, location, 'Location created');
  } catch (err) {
    next(err);
  }
}

export async function updateLocation(req: Request, res: Response, next: NextFunction) {
  try {
    const location = await locationService.updateLocation(
      req.params.id,
      req.body,
      req.user!.role,
      req.user!.assignedHostel,
    );
    sendSuccess(res, location, 'Location updated');
  } catch (err) {
    next(err);
  }
}

// Generate QR code as PNG image pointing to the report page
export async function getLocationQr(req: Request, res: Response, next: NextFunction) {
  try {
    const location = await locationService.getLocationById(req.params.id);
    const reportUrl = `${APP_BASE_URL}/report/${location.locationCode}`;

    const png = await QRCode.toBuffer(reportUrl, {
      type: 'png',
      width: 400,
      margin: 2,
      color: { dark: '#1e3a5f', light: '#ffffff' },
    });

    res.setHeader('Content-Type', 'image/png');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="qr-${location.locationCode.slice(0, 8)}.png"`,
    );
    res.send(png);
  } catch (err) {
    next(err);
  }
}
