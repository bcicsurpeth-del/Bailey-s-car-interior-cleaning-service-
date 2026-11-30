import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type * as WebPushTypes from 'web-push';
import { initializeApp, getApps } from '@firebase/app';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from '@firebase/firestore';
import {
  normalizeAvailabilitySchedule,
  parseLondonDateTimeMs,
} from './src/utils/bookingSchedule.ts';
import type { BookedSlotRecord } from './src/utils/bookingSchedule.ts';
import {
  DEFAULT_SITE_CONTENT,
  type EmailCustomizationContent,
  formatEmailDelayText,
  normalizeSiteContent,
} from './src/utils/siteContent.ts';
import { containsInappropriateContent } from './src/utils/contentModeration.ts';
import {
  buildMonzoPayUrl,
  formatPaymentMethodLabel,
  generatePaymentReference,
  normalizeAccountNumber,
  normalizeMonzoLinkInput,
  normalizePaymentStatus,
  normalizeSortCode,
  parseMonzoHandle,
} from './src/utils/monzo.ts';
import { getDiscountForTier, getTierInfo } from './src/utils/loyalty.ts';

import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);
const webpush = require('web-push') as typeof WebPushTypes;

const OWNER_TARGET_EMAIL =
  process.env.OWNER_NOTIFICATION_EMAIL?.trim() || DEFAULT_SITE_CONTENT.contact.email;

type AllEmailKind =
  | 'booked'
  | 'client_booked'
  | 'cancelled'
  | 'payment'
  | 'client_confirm'
  | 'reschedule'
  | 'owner_reschedule';

interface EmailLogEntry {
  id: string;
  kind: AllEmailKind | 'test';
  to: string;
  subject: string;
  text: string;
  status: 'sent' | 'preview' | 'failed';
  provider: 'resend' | 'smtp' | 'ethereal' | 'none';
  previewUrl?: string;
  error?: string;
  sentAt: string;
}

const ALL_EMAIL_KINDS: AllEmailKind[] = [
  'client_booked',
  'booked',
  'payment',
  'client_confirm',
  'reschedule',
  'owner_reschedule',
  'cancelled',
];

let latestEmailBranding: EmailCustomizationContent = DEFAULT_SITE_CONTENT.emailCustomization;

function sanitizeEmailHexColor(raw: unknown, fallback: string): string {
  return typeof raw === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.trim())
    ? raw.trim().toLowerCase()
    : fallback;
}

const EMAIL_LOG_FILE_PATH = '/tmp/bailey-recent-email-logs.json';

function loadPersistedEmailLogs(): EmailLogEntry[] {
  try {
    if (!fs.existsSync(EMAIL_LOG_FILE_PATH)) return [];
    const raw = fs.readFileSync(EMAIL_LOG_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is EmailLogEntry => Boolean(item && typeof item === 'object' && typeof item.id === 'string'))
      .slice(0, 40);
  } catch {
    return [];
  }
}

function savePersistedEmailLogs(entries: EmailLogEntry[]) {
  try {
    fs.writeFileSync(EMAIL_LOG_FILE_PATH, JSON.stringify(entries.slice(0, 40)), 'utf8');
  } catch {
    // Ignore /tmp persistence failure
  }
}

const recentOwnerEmails: EmailLogEntry[] = loadPersistedEmailLogs();

function escapeEmailHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSmtpHost(raw?: string): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/^[a-zA-Z]+:\s*\/\s*\/?/i, '')
    .replace(/^[:/\s]+/, '')
    .split('/')[0]
    .replace(/\s+/g, '');
  if (!cleaned || cleaned === 'gmail.com' || !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleaned)) {
    return 'smtp.gmail.com';
  }
  return cleaned;
}

function sanitizeSmtpPort(raw?: string): number {
  const n = Number((raw || '').trim());
  return Number.isInteger(n) && n > 0 && n <= 65535 ? n : 465;
}

function cleanEnvSecret(raw?: string): string {
  return (raw || '').trim().replace(/^["']|["']$/g, '').trim();
}

function getDynamicBaseUrl(req?: Request): string {
  const envAppUrl = (process.env.APP_URL || '').trim();
  if (req) {
    const host = req.get('host') || '';
    if (host && !host.includes('localhost') && !host.includes('127.0.0.1')) {
      const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
      return `${proto}://${host}`.replace(/\/+$/, '');
    }
  }
  if (envAppUrl && envAppUrl !== 'MY_APP_URL') {
    return envAppUrl.replace(/\/+$/, '');
  }
  if (req) {
    const host = req.get('host') || '';
    if (host) {
      const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
      return `${proto}://${host}`.replace(/\/+$/, '');
    }
  }
  return `http://localhost:${PORT}`;
}

function getPublicAppBaseUrl(req?: Request): string {
  const envAppUrl = (process.env.APP_URL || '').trim();
  if (envAppUrl && envAppUrl !== 'MY_APP_URL' && !envAppUrl.includes('ais-dev-')) {
    return envAppUrl.replace(/\/+$/, '');
  }
  const dynamic = getDynamicBaseUrl(req);
  if (dynamic.includes('://ais-dev-')) {
    return dynamic.replace('://ais-dev-', '://ais-pre-');
  }
  return dynamic;
}

function getEmailInlineAttachments(branding?: Partial<EmailCustomizationContent>) {
  const effective = { ...latestEmailBranding, ...(branding || {}) };
  const attachments: Array<{ filename: string; path: string; cid: string }> = [];
  const logoPath = fs.existsSync(path.resolve(__dirname, 'public/images/logo.png'))
    ? path.resolve(__dirname, 'public/images/logo.png')
    : path.resolve(
        __dirname,
        'public/assets/aistudio/1796055488045_43089d57.jpg',
      );
  const banner1Path = path.resolve(__dirname, 'public/images/car_clean_banner.jpg');
  const banner2Path = path.resolve(__dirname, 'public/images/car_interior_vacuum.jpg');
  if (effective.showLogo !== false && fs.existsSync(logoPath)) {
    attachments.push({
      filename: 'logo.png',
      path: logoPath,
      cid: 'brand_logo@baileyscarcare',
    });
  }
  if (effective.showHeroBanner !== false && fs.existsSync(banner1Path)) {
    attachments.push({
      filename: 'car_clean_banner.jpg',
      path: banner1Path,
      cid: 'car_clean_banner@baileyscarcare',
    });
  }
  if (effective.showFeatureBanner !== false && fs.existsSync(banner2Path)) {
    attachments.push({
      filename: 'car_interior_vacuum.jpg',
      path: banner2Path,
      cid: 'car_interior_vacuum@baileyscarcare',
    });
  }
  return attachments;
}

function buildRichEmailHtml(params: {
  subject: string;
  textContent: string;
  kind?: EmailLogEntry['kind'];
  baseUrl?: string;
  contactEmail?: string;
  branding?: Partial<EmailCustomizationContent>;
  previewAssetMode?: 'cid' | 'web';
}): string {
  const baseUrl = (params.baseUrl || getPublicAppBaseUrl()).replace(/\/+$/, '');
  const kind = params.kind || 'test';
  const contactEmail = (params.contactEmail || OWNER_TARGET_EMAIL).trim();
  const b: EmailCustomizationContent = {
    ...latestEmailBranding,
    ...(params.branding || {}),
  };
  const headerBgHex = sanitizeEmailHexColor(b.headerBgHex, '#0f172a');
  const accentColorHex = sanitizeEmailHexColor(b.accentColorHex, '#0369a1');
  const useWebAssets = params.previewAssetMode === 'web';
  const logoSrc = useWebAssets ? '/images/logo.png' : 'cid:brand_logo@baileyscarcare';
  const heroBannerSrc = useWebAssets
    ? '/images/car_clean_banner.jpg'
    : 'cid:car_clean_banner@baileyscarcare';
  const featureBannerSrc = useWebAssets
    ? '/images/car_interior_vacuum.jpg'
    : 'cid:car_interior_vacuum@baileyscarcare';

  let badgeText = '🚗 Car Interior Clean';
  let badgeBg = '#eff6ff';
  let badgeColor = '#1d4ed8';
  let badgeBorder = '#bfdbfe';

  if (kind === 'client_confirm') {
    badgeText = `✅ ${escapeEmailHtml(b.confirmBadgeText || 'Paid & Officially Confirmed')}`;
    badgeBg = '#f0fdf4';
    badgeColor = '#15803d';
    badgeBorder = '#bbf7d0';
  } else if (kind === 'client_booked') {
    badgeText = '💳 Provisional Booking · Pay with Monzo.me';
    badgeBg = '#ecfeff';
    badgeColor = '#0e7490';
    badgeBorder = '#a5f3fc';
  } else if (kind === 'cancelled') {
    badgeText = '❌ Booking Cancelled';
    badgeBg = '#fff1f2';
    badgeColor = '#be123c';
    badgeBorder = '#fecdd3';
  } else if (kind === 'payment') {
    badgeText = '💳 Action Needed · Client Tapped "I\'ve Paid"';
    badgeBg = '#fefce8';
    badgeColor = '#a16207';
    badgeBorder = '#fef08a';
  } else if (kind === 'reschedule' || kind === 'owner_reschedule') {
    badgeText = `🗓️ ${escapeEmailHtml(b.rescheduleBadgeText || 'Appointment Rescheduled')}`;
    badgeBg = '#f0fdfa';
    badgeColor = '#0f766e';
    badgeBorder = '#99f6e4';
  }

  // Parse lines of textContent into paragraphs, structured key-value tables, step pills & action buttons
  const rawLines = params.textContent.split('\n');
  const blocks: string[] = [];
  const currentBullets: string[] = [];
  let detectedCtaUrl = '';
  let detectedCtaLabel = '';
  let detectedCtaStyle: 'blue' | 'green' | 'purple' = 'blue';

  const flushBullets = () => {
    if (currentBullets.length > 0) {
      const hasKeyValuePairs = currentBullets.some((b) => b.includes(':') && b.indexOf(':') < 40);

      if (hasKeyValuePairs) {
        const rowsHtml = currentBullets
          .map((b) => {
            const colonIdx = b.indexOf(':');
            if (colonIdx > 0 && colonIdx < 40) {
              const rawKey = b.slice(0, colonIdx).trim();
              const rawVal = b.slice(colonIdx + 1).trim();
              let formattedVal = rawVal;

              const lowerKey = rawKey.toLowerCase();
              if (lowerKey.includes('status')) {
                if (rawVal.toLowerCase().includes('paid')) {
                  formattedVal = `<span style="display:inline-block;background:#dcfce7;border:1px solid #86efac;color:#15803d;padding:3px 10px;border-radius:6px;font-weight:700;font-size:12.5px;">${rawVal}</span>`;
                } else {
                  formattedVal = `<span style="display:inline-block;background:#fef3c7;border:1px solid #fde68a;color:#92400e;padding:3px 10px;border-radius:6px;font-weight:700;font-size:12.5px;">${rawVal}</span>`;
                }
              } else if (lowerKey.includes('reference') || lowerKey.includes('ref')) {
                formattedVal = `<span style="display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;background:#f1f5f9;border:1px solid #cbd5e1;padding:3px 10px;border-radius:6px;font-weight:800;color:#0f172a;letter-spacing:0.8px;">${rawVal}</span>`;
              } else if (lowerKey.includes('date') || lowerKey.includes('time') || lowerKey.includes('slot')) {
                formattedVal = `<strong style="color:#0f172a;font-weight:700;">${rawVal}</strong>`;
              } else if (lowerKey.includes('tier')) {
                formattedVal = `<span style="display:inline-block;background:#faf5ff;border:1px solid #d8b4fe;color:#6b21a8;padding:3px 10px;border-radius:6px;font-weight:700;font-size:12.5px;">${rawVal}</span>`;
              } else if (lowerKey.includes('saving') || lowerKey.includes('save')) {
                formattedVal = `<span style="display:inline-block;background:#ecfdf5;border:1px solid #6ee7b7;color:#047857;padding:3px 10px;border-radius:6px;font-weight:700;font-size:12.5px;">${rawVal}</span>`;
              } else if (lowerKey.includes('price') || lowerKey.includes('amount')) {
                formattedVal = `<strong style="color:#0f172a;font-weight:800;font-size:14px;">${rawVal}</strong>`;
              } else if (lowerKey.includes('service') || lowerKey.includes('package')) {
                formattedVal = `<strong style="color:#0369a1;font-weight:700;">${rawVal}</strong>`;
              }

              let icon = '•';
              if (lowerKey.includes('status')) icon = '🏷️';
              else if (lowerKey.includes('reference') || lowerKey.includes('ref')) icon = '💳';
              else if (lowerKey.includes('tier')) icon = '🏆';
              else if (lowerKey.includes('saving') || lowerKey.includes('save')) icon = '💸';
              else if (lowerKey.includes('price') || lowerKey.includes('amount')) icon = '💷';
              else if (lowerKey.includes('date') || lowerKey.includes('time') || lowerKey.includes('slot')) icon = '📅';
              else if (lowerKey.includes('address')) icon = '📍';
              else if (lowerKey.includes('car') || lowerKey.includes('vehicle')) icon = '🚗';
              else if (lowerKey.includes('service') || lowerKey.includes('package')) icon = '✨';
              else if (lowerKey.includes('client') || lowerKey.includes('name')) icon = '👤';

              return `<tr>
                <td style="padding:9px 12px;font-weight:700;color:#475569;width:150px;vertical-align:middle;font-size:13px;border-bottom:1px solid #f1f5f9;background:#f8fafc;">
                  ${icon} ${rawKey}
                </td>
                <td style="padding:9px 14px;color:#0f172a;vertical-align:middle;font-size:13.5px;border-bottom:1px solid #f1f5f9;background:#ffffff;">
                  ${formattedVal}
                </td>
              </tr>`;
            }
            return `<tr>
              <td colspan="2" style="padding:8px 14px;color:#334155;font-size:13px;border-bottom:1px solid #f1f5f9;background:#ffffff;">
                • ${b}
              </td>
            </tr>`;
          })
          .join('');

        blocks.push(`
          <div style="border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;margin:16px 0;box-shadow:0 2px 8px rgba(15,23,42,0.04);">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
              ${rowsHtml}
            </table>
          </div>
        `);
      } else {
        const itemsHtml = currentBullets
          .map((b) => `<li style="margin-bottom:8px;line-height:1.55;color:#334155;">${b}</li>`)
          .join('');
        blocks.push(
          `<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:16px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,0.03);"><ul style="margin:0;padding-left:20px;font-size:14px;">${itemsHtml}</ul></div>`,
        );
      }
      currentBullets.length = 0;
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i].trim();
    if (!rawLine) {
      flushBullets();
      continue;
    }

    // Detect Monzo pay link
    if (
      rawLine.startsWith('https://monzo.me') ||
      rawLine.startsWith('https://pay.monzo.com')
    ) {
      flushBullets();
      detectedCtaUrl = rawLine;
      detectedCtaLabel = '👉 Tap Here to Pay via Monzo.me';
      detectedCtaStyle = 'blue';
      continue;
    }

    // Detect Reviews link
    if (rawLine.includes('/#reviews')) {
      const match = rawLine.match(/https?:\/\/[^\s]+#reviews/);
      if (match) {
        flushBullets();
        detectedCtaUrl = match[0];
        detectedCtaLabel = '⭐ Leave a Review on Bailey\'s Website';
        detectedCtaStyle = 'purple';
      }
    }

    // Detect bullet points or checklists
    if (
      rawLine.startsWith('•') ||
      rawLine.startsWith('-') ||
      /^[0-9]+\.\s/.test(rawLine)
    ) {
      const cleanBullet = rawLine.replace(/^[•\-\s0-9.]+\s*/, '');
      currentBullets.push(escapeEmailHtml(cleanBullet));
      continue;
    }

    flushBullets();

    // Check if it's a section heading line
    if (rawLine.endsWith(':') && rawLine.length <= 60) {
      blocks.push(
        `<h3 style="color:#0f172a;font-size:15px;font-weight:700;margin:22px 0 8px 0;letter-spacing:-0.2px;display:flex;align-items:center;">
          ${escapeEmailHtml(rawLine)}
        </h3>`,
      );
    } else if (rawLine.startsWith('Hi ') || rawLine.startsWith('Hello ')) {
      blocks.push(
        `<div style="font-size:18px;font-weight:800;color:#0f172a;margin:0 0 14px 0;letter-spacing:-0.3px;">
          ${escapeEmailHtml(rawLine)}
        </div>`,
      );
    } else if (
      rawLine.startsWith('(TEST PREVIEW') ||
      rawLine.startsWith('(TEST ')
    ) {
      blocks.push(
        `<div style="background:#fef3c7;border:1.5px solid #fde68a;border-radius:10px;padding:9px 14px;font-size:12px;font-weight:600;color:#92400e;margin-bottom:16px;">
          ${escapeEmailHtml(rawLine)}
        </div>`,
      );
    } else {
      blocks.push(
        `<p style="font-size:14.5px;line-height:1.65;color:#334155;margin:10px 0;">${escapeEmailHtml(
          rawLine,
        )}</p>`,
      );
    }
  }
  flushBullets();

  // If client_confirm or reschedule, provide a primary View Booking Pass button if not already assigned
  if (!detectedCtaUrl && (kind === 'client_confirm' || kind === 'reschedule')) {
    detectedCtaUrl = `${baseUrl}/#client-login`;
    detectedCtaLabel = `📱 ${b.confirmCtaLabel || 'View Confirmed Booking Pass'}`;
    detectedCtaStyle = 'green';
  }

  let buttonHtml = '';
  if (detectedCtaUrl) {
    let btnBg = '#2563eb';
    let btnShadow = 'rgba(37,99,235,0.3)';
    if (detectedCtaStyle === 'green') {
      btnBg = '#059669';
      btnShadow = 'rgba(5,150,105,0.3)';
    } else if (detectedCtaStyle === 'purple') {
      btnBg = '#7c3aed';
      btnShadow = 'rgba(124,58,237,0.3)';
    }
    buttonHtml = `
      <div style="text-align:center;margin:28px 0 24px 0;">
        <a href="${escapeEmailHtml(detectedCtaUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:${btnBg};color:#ffffff;text-decoration:none;padding:15px 34px;border-radius:12px;font-weight:800;font-size:15px;letter-spacing:0.2px;box-shadow:0 6px 18px ${btnShadow};">
          ${escapeEmailHtml(detectedCtaLabel)}
        </a>
        <div style="margin-top:9px;font-size:12px;color:#64748b;">
          ${
            detectedCtaStyle === 'blue'
              ? '💳 Secure Monzo.me payment · Accepts Apple Pay, Google Pay, debit card, or Monzo app'
              : detectedCtaStyle === 'purple'
              ? 'Takes only 30 seconds · Or simply reply directly to this email!'
              : 'Log in anytime with your booking email and phone number'
          }
        </div>
      </div>
    `;
  }

  const contentHtml = blocks.join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeEmailHtml(params.subject)}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#f8fafc;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#0f172a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;padding:0;margin:0;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(15,23,42,0.08);border:1px solid #e2e8f0;">
          
          <!-- BRAND HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,${headerBgHex} 0%,${accentColorHex} 100%);padding:26px 24px;text-align:center;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center">
                    ${
                      b.showLogo !== false
                        ? `<img src="${logoSrc}" alt="${escapeEmailHtml(b.headerBrandName)}" width="84" height="84" style="width:84px;height:84px;border-radius:999px;border:2px solid rgba(255,255,255,0.3);display:block;margin:0 auto 12px auto;object-fit:cover;background:#1b1f25;" />`
                        : ''
                    }
                    <div style="display:inline-block;background:rgba(255,255,255,0.14);padding:5px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.25);margin-bottom:10px;">
                      <span style="font-size:11.5px;font-weight:700;color:#f8fafc;letter-spacing:1px;text-transform:uppercase;">
                        ✨ ${escapeEmailHtml(b.headerKicker)}
                      </span>
                    </div>
                    <h1 style="color:#ffffff;margin:0 0 6px 0;font-size:25px;font-weight:800;letter-spacing:-0.5px;">
                      ${escapeEmailHtml(b.headerBrandName.replace(/\s*®\s*$/, ''))} <span style="color:#7dd3fc;">®</span>
                    </h1>
                    <p style="color:#e0f2fe;margin:0;font-size:13px;font-weight:500;">
                      ${escapeEmailHtml(b.headerTagline)}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${
            b.showHeroBanner !== false
              ? `<!-- PRIMARY HERO PICTURE BANNER -->
          <tr>
            <td style="padding:20px 24px 0 24px;background-color:#ffffff;text-align:center;">
              <div style="border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(15,23,42,0.08);border:1px solid #e2e8f0;background:#0f172a;">
                <img src="${heroBannerSrc}" alt="Spotless car interior clean by Bailey" style="width:100%;max-width:552px;height:auto;display:block;margin:0;object-fit:cover;" />
              </div>
              <div style="margin-top:8px;font-size:12px;color:#64748b;font-style:italic;">
                🚗 Spotless vacuumed footwells, stain-cleaned seats &amp; dust-free cabin on your own driveway
              </div>
            </td>
          </tr>`
              : ''
          }

          <!-- STATUS BADGE -->
          <tr>
            <td style="padding:18px 24px 0 24px;background-color:#ffffff;text-align:center;">
              <div style="display:inline-block;background-color:${badgeBg};border:1.5px solid ${badgeBorder};color:${badgeColor};padding:8px 20px;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:0.2px;">
                ${badgeText}
              </div>
            </td>
          </tr>

          <!-- MAIN CONTENT BODY -->
          <tr>
            <td style="padding:16px 24px 20px 24px;background-color:#ffffff;">
              <div style="font-size:14.5px;line-height:1.6;color:#334155;">
                ${contentHtml}
              </div>

              ${buttonHtml}

              ${
                b.showFeatureBanner !== false
                  ? `<!-- SECONDARY FEATURE PICTURE: DEEP VACUUM EXTRACTION -->
              <div style="border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(15,23,42,0.06);border:1px solid #e2e8f0;background:#ffffff;margin:24px 0 16px 0;">
                <img src="${featureBannerSrc}" alt="Bailey high power vacuum crevice cleaning in progress" style="width:100%;max-width:552px;height:auto;display:block;margin:0;object-fit:cover;" />
                <div style="padding:12px 16px;background:#f8fafc;border-top:1px solid #f1f5f9;font-size:12px;color:#475569;line-height:1.5;">
                  <strong style="color:#0f172a;">✨ Bailey's Quality Standard:</strong> High-power vacuum crevice extraction pulling dirt, crumbs &amp; grit right out of seat runners, footwell carpets &amp; tight seams.
                </div>
              </div>`
                  : ''
              }

              ${
                b.showChecklistCard !== false
                  ? `<!-- DAY-OF PREPARATION CHECKLIST CARD -->
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:18px 20px;margin-top:20px;">
                <h4 style="margin:0 0 10px 0;color:#0f172a;font-size:13.5px;font-weight:700;">
                  📋 3 Simple Day-of Reminders:
                </h4>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:13px;color:#475569;line-height:1.5;">
                  <tr>
                    <td style="padding:5px 0;vertical-align:top;width:26px;">🚗</td>
                    <td style="padding:5px 0;"><strong>Private Driveway:</strong> Car must be safely parked on your driveway with the handbrake firmly on.</td>
                  </tr>
                  <tr>
                    <td style="padding:5px 0;vertical-align:top;width:26px;">🔌</td>
                    <td style="padding:5px 0;"><strong>Power Access:</strong> Bailey trolley-walks with an extension lead ready to plug into an outdoor/garage socket.</td>
                  </tr>
                  <tr>
                    <td style="padding:5px 0;vertical-align:top;width:26px;">🧺</td>
                    <td style="padding:5px 0;"><strong>Clear Personal Items:</strong> Please remove loose valuables, coins, and child seats beforehand.</td>
                  </tr>
                </table>
              </div>`
                  : ''
              }

              <!-- BAILEY DIRECT CONTACT CARD -->
              <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:14px;padding:16px 20px;margin-top:16px;text-align:center;">
                <p style="margin:0 0 8px 0;font-size:13px;font-weight:700;color:${accentColorHex};">
                  Need to ask Bailey anything about your clean?
                </p>
                <div style="font-size:13px;color:#0c4a6e;">
                  ✉️ <strong>Email:</strong> <a href="mailto:${escapeEmailHtml(contactEmail)}" style="color:${accentColorHex};text-decoration:underline;font-weight:600;">${escapeEmailHtml(contactEmail)}</a>
                </div>
              </div>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background-color:${headerBgHex};padding:24px;text-align:center;border-top:1px solid #e2e8f0;">
              <p style="margin:0 0 8px 0;color:#f8fafc;font-size:13px;font-weight:700;">
                ${escapeEmailHtml(b.footerBrandLine)}
              </p>
              <p style="margin:0 0 10px 0;color:#cbd5e1;font-size:11.5px;line-height:1.5;">
                ${escapeEmailHtml(b.footerSubtext)}
              </p>
              <p style="margin:0;color:#94a3b8;font-size:11px;line-height:1.4;">
                ${escapeEmailHtml(b.footerPolicyNote)}
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function getEmailProviderConfig() {
  const rawResend = cleanEnvSecret(process.env.RESEND_API_KEY);
  const resendApiKey = rawResend.startsWith('re_') ? rawResend : '';
  const smtpUser = cleanEnvSecret(process.env.SMTP_USER || process.env.GMAIL_USER);
  const smtpPass = cleanEnvSecret(process.env.SMTP_PASS || process.env.GMAIL_PASS);
  const smtpHost = sanitizeSmtpHost(cleanEnvSecret(process.env.SMTP_HOST));
  const smtpPort = sanitizeSmtpPort(cleanEnvSecret(process.env.SMTP_PORT));
  const envFrom = cleanEnvSecret(process.env.EMAIL_FROM);
  const smtpFrom =
    envFrom && smtpUser && envFrom.toLowerCase().includes(smtpUser.toLowerCase())
      ? envFrom
      : smtpUser
      ? `"Bailey's car interior cleaning service ®" <${smtpUser}>`
      : envFrom || "Bailey's car interior cleaning service ® <onboarding@resend.dev>";
  const resendFrom = envFrom || "Bailey's car interior cleaning service ® <onboarding@resend.dev>";
  const emailFrom = resendApiKey ? resendFrom : smtpFrom;

  if (resendApiKey) {
    return {
      configured: true,
      provider: 'resend' as const,
      resendApiKey,
      emailFrom: resendFrom,
      smtpFrom,
    };
  }
  if (smtpUser && smtpPass) {
    return {
      configured: true,
      provider: 'smtp' as const,
      smtpHost,
      smtpPort,
      smtpUser,
      smtpPass,
      emailFrom: smtpFrom,
      smtpFrom,
    };
  }
  return { configured: false, provider: 'none' as const, emailFrom, smtpFrom };
}

function recordEmailLog(entry: EmailLogEntry) {
  recentOwnerEmails.unshift(entry);
  if (recentOwnerEmails.length > 40) {
    recentOwnerEmails.length = 40;
  }
  savePersistedEmailLogs(recentOwnerEmails);
}

interface PooledEtherealSession {
  transporter: ReturnType<typeof nodemailer.createTransport>;
  user: string;
}

async function createPooledEtherealSession(): Promise<PooledEtherealSession | null> {
  try {
    return await Promise.race([
      (async () => {
        const testAccount = await nodemailer.createTestAccount();
        const transporter = nodemailer.createTransport({
          host: testAccount.smtp.host,
          port: testAccount.smtp.port,
          secure: testAccount.smtp.secure,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
        return { transporter, user: testAccount.user };
      })(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
    ]);
  } catch {
    return null;
  }
}

async function generateEtherealPreviewUrl(
  toEmail: string,
  subject: string,
  textContent: string,
  html: string,
  branding?: Partial<EmailCustomizationContent>,
  pooledSession?: PooledEtherealSession | null,
): Promise<string> {
  try {
    return await Promise.race([
      (async () => {
        const session = pooledSession ?? (await createPooledEtherealSession());
        if (!session) return '';
        const attachments = getEmailInlineAttachments(branding);
        const info = await session.transporter.sendMail({
          from: `"${(branding?.headerBrandName || latestEmailBranding.headerBrandName || "Bailey's car interior cleaning service ®").replace(/"/g, '')}" <${session.user}>`,
          to: toEmail,
          subject,
          text: textContent,
          html,
          attachments: attachments.length > 0 ? attachments : undefined,
        });
        return nodemailer.getTestMessageUrl(info) || '';
      })(),
      new Promise<string>((resolve) => setTimeout(() => resolve(''), 4500)),
    ]);
  } catch {
    return '';
  }
}

async function sendEmailNotification(
  toEmail: string,
  subject: string,
  textContent: string,
  options?: {
    kind?: EmailLogEntry['kind'];
    allowEtherealPreview?: boolean;
    html?: string;
    baseUrl?: string;
    replyTo?: string;
    contactEmail?: string;
    branding?: Partial<EmailCustomizationContent>;
    pooledEthereal?: PooledEtherealSession | null;
    skipHistoryLog?: boolean;
  },
): Promise<EmailLogEntry> {
  const recipient = (toEmail || '').trim() || OWNER_TARGET_EMAIL;
  const kind = options?.kind || 'test';
  const cfg = getEmailProviderConfig();
  const replyTo = (options?.replyTo || OWNER_TARGET_EMAIL).trim();
  const branding = options?.branding ?? latestEmailBranding;
  const html =
    options?.html ||
    buildRichEmailHtml({
      subject,
      textContent,
      kind,
      baseUrl: options?.baseUrl || getPublicAppBaseUrl(),
      contactEmail: options?.contactEmail,
      branding,
    });

  const baseEntry: Omit<EmailLogEntry, 'status' | 'provider'> = {
    id: `eml-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    to: recipient,
    subject,
    text: textContent,
    sentAt: new Date().toISOString(),
  };

  let resendFailureMessage = '';

  if (cfg.provider === 'resend') {
    try {
      if (!cfg.resendApiKey.startsWith('re_')) {
        throw new Error('RESEND_API_KEY in Secrets is invalid (Resend keys start with re_...).');
      }
      const attachments = getEmailInlineAttachments(branding);
      const resendAttachments = attachments.map((a) => ({
        filename: a.filename,
        content: fs.readFileSync(a.path).toString('base64'),
      }));
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: cfg.emailFrom,
          to: [recipient],
          reply_to: replyTo,
          subject,
          text: textContent,
          html,
          ...(resendAttachments.length > 0 ? { attachments: resendAttachments } : {}),
        }),
      });
      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`Resend API error (${response.status}): ${errBody || response.statusText}`);
      }
      const entry: EmailLogEntry = { ...baseEntry, status: 'sent', provider: 'resend' };
      if (!options?.skipHistoryLog) recordEmailLog(entry);
      return entry;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Resend delivery failed.';
      resendFailureMessage = msg;
      console.log('[Email Info] Resend skipped/failed:', msg);
      const smtpUser = cleanEnvSecret(process.env.SMTP_USER || process.env.GMAIL_USER);
      const smtpPass = cleanEnvSecret(process.env.SMTP_PASS || process.env.GMAIL_PASS);
      if (!(smtpUser && smtpPass)) {
        const previewUrl = options?.allowEtherealPreview
          ? await generateEtherealPreviewUrl(recipient, subject, textContent, html, branding, options?.pooledEthereal)
          : '';
        const entry: EmailLogEntry = {
          ...baseEntry,
          status: 'failed',
          provider: 'resend',
          error: msg,
          ...(previewUrl ? { previewUrl } : {}),
        };
        if (!options?.skipHistoryLog) recordEmailLog(entry);
        return entry;
      }
    }
  }

  const smtpUser = cleanEnvSecret(process.env.SMTP_USER || process.env.GMAIL_USER);
  const rawSmtpPass = cleanEnvSecret(process.env.SMTP_PASS || process.env.GMAIL_PASS);
  const smtpHost = sanitizeSmtpHost(cleanEnvSecret(process.env.SMTP_HOST));
  const smtpPort = sanitizeSmtpPort(cleanEnvSecret(process.env.SMTP_PORT));
  const smtpPass =
    smtpHost.includes('gmail') && rawSmtpPass.replace(/\s+/g, '').length === 16
      ? rawSmtpPass.replace(/\s+/g, '')
      : rawSmtpPass;

  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      const mailAttachments = getEmailInlineAttachments(branding);
      const info = await transporter.sendMail({
        from: cfg.smtpFrom,
        replyTo,
        to: recipient,
        subject,
        text: textContent,
        html,
        attachments: mailAttachments.length > 0 ? mailAttachments : undefined,
      });
      const rejected = Array.isArray(info.rejected) ? info.rejected.map(String) : [];
      const accepted = Array.isArray(info.accepted) ? info.accepted.map(String) : [];
      if (rejected.length > 0 || accepted.length === 0) {
        throw new Error(
          `SMTP server rejected recipient (${rejected.join(', ') || recipient}): ${info.response || 'not accepted'}`,
        );
      }
      console.log(
        `[Email SMTP] Sent ${kind} to ${recipient} (messageId=${info.messageId || 'n/a'}, response=${info.response || 'ok'})`,
      );
      const entry: EmailLogEntry = { ...baseEntry, status: 'sent', provider: 'smtp' };
      if (!options?.skipHistoryLog) recordEmailLog(entry);
      return entry;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SMTP delivery failed.';
      const combinedMsg = resendFailureMessage ? `${resendFailureMessage} | SMTP: ${msg}` : msg;
      console.log('[Email Info] SMTP delivery notice:', combinedMsg);
      const previewUrl = options?.allowEtherealPreview
        ? await generateEtherealPreviewUrl(recipient, subject, textContent, html, branding, options?.pooledEthereal)
        : '';
      const entry: EmailLogEntry = {
        ...baseEntry,
        status: 'failed',
        provider: 'smtp',
        error: combinedMsg,
        ...(previewUrl ? { previewUrl } : {}),
      };
      if (!options?.skipHistoryLog) recordEmailLog(entry);
      return entry;
    }
  }

  if (options?.allowEtherealPreview) {
    const previewUrl = await generateEtherealPreviewUrl(
      recipient,
      subject,
      textContent,
      html,
      branding,
      options?.pooledEthereal,
    );
    if (previewUrl) {
      const entry: EmailLogEntry = {
        ...baseEntry,
        status: 'preview',
        provider: 'ethereal',
        previewUrl,
      };
      if (!options?.skipHistoryLog) recordEmailLog(entry);
      return entry;
    }
  }

  console.log(`[Email Notification Preview to ${recipient}] Subject: ${subject}\n${textContent}`);
  const entry: EmailLogEntry = { ...baseEntry, status: 'preview', provider: 'none' };
  if (!options?.skipHistoryLog) recordEmailLog(entry);
  return entry;
}

async function sendOwnerEmailNotification(
  subject: string,
  textContent: string,
  options?: {
    kind?: EmailLogEntry['kind'];
    allowEtherealPreview?: boolean;
    html?: string;
    baseUrl?: string;
    replyTo?: string;
    contactEmail?: string;
    branding?: Partial<EmailCustomizationContent>;
    pooledEthereal?: PooledEtherealSession | null;
    skipHistoryLog?: boolean;
  },
): Promise<EmailLogEntry> {
  return sendEmailNotification(OWNER_TARGET_EMAIL, subject, textContent, {
    allowEtherealPreview: options?.allowEtherealPreview ?? true,
    ...options,
  });
}

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const OWNER_AUTH_FILE_PATH = path.resolve(__dirname, '.data', 'owner-auth.json');

interface ClaimedOwnerAuth {
  salt: string;
  hash: string;
}

function readClaimedOwnerAuth(): ClaimedOwnerAuth | null {
  try {
    if (!fs.existsSync(OWNER_AUTH_FILE_PATH)) return null;
    const parsed = JSON.parse(fs.readFileSync(OWNER_AUTH_FILE_PATH, 'utf8')) as Partial<ClaimedOwnerAuth>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string' && parsed.salt && parsed.hash) {
      return { salt: parsed.salt, hash: parsed.hash };
    }
    return null;
  } catch {
    return null;
  }
}

function writeClaimedOwnerAuth(password: string): boolean {
  try {
    fs.mkdirSync(path.dirname(OWNER_AUTH_FILE_PATH), { recursive: true });
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    fs.writeFileSync(
      OWNER_AUTH_FILE_PATH,
      JSON.stringify({ salt, hash }),
      { flag: 'wx', mode: 0o600 },
    );
    return true;
  } catch {
    return false;
  }
}

function isOwnerConfigured(): boolean {
  const envPw = process.env.OWNER_PASSWORD?.trim();
  if (envPw) return true;
  return Boolean(readClaimedOwnerAuth());
}

function safeEqualStrings(a: string, b: string): boolean {
  const da = crypto.createHash('sha256').update(a).digest();
  const dbHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(da, dbHash);
}

function verifyOwnerPassword(candidate: string): boolean {
  if (!candidate) return false;
  const envPw = process.env.OWNER_PASSWORD?.trim();
  if (envPw) {
    return safeEqualStrings(candidate, envPw);
  }
  const claimed = readClaimedOwnerAuth();
  if (!claimed) return false;
  try {
    const derived = crypto.scryptSync(candidate, claimed.salt, 64);
    const expected = Buffer.from(claimed.hash, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function signOwnerToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'owner', exp: Date.now() + 24 * 60 * 60_000 }),
    'utf8',
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyOwnerToken(token: string): boolean {
  if (!token || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  try {
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    if (!safeEqualStrings(sig, expectedSig)) return false;
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function isAuthorizedOwnerRequest(req: Request, bodyCredential?: unknown): boolean {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (verifyOwnerToken(bearer) || verifyOwnerPassword(bearer)) {
      return true;
    }
  }
  const candidate =
    typeof bodyCredential === 'string'
      ? bodyCredential
      : typeof req.body?.password === 'string'
        ? req.body.password
        : typeof req.body?.ownerPassword === 'string'
          ? req.body.ownerPassword
          : '';
  if (!candidate) return false;
  return verifyOwnerToken(candidate) || verifyOwnerPassword(candidate);
}

const firebaseConfigRaw = fs.readFileSync(
  new URL('./firebase-applet-config.json', import.meta.url),
  'utf8',
);
const firebaseConfig = JSON.parse(firebaseConfigRaw) as {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
  oAuthClientId?: string;
  firestoreDatabaseId?: string;
};

const firebaseApp =
  getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

const serverDatabaseId = firebaseConfig.firestoreDatabaseId;

function initServerFirestore() {
  try {
    return serverDatabaseId
      ? initializeFirestore(
          firebaseApp,
          { experimentalForceLongPolling: true },
          serverDatabaseId,
        )
      : initializeFirestore(firebaseApp, { experimentalForceLongPolling: true });
  } catch {
    return serverDatabaseId
      ? getFirestore(firebaseApp, serverDatabaseId)
      : getFirestore(firebaseApp);
  }
}

const db = initServerFirestore();

function buildDeterministicVapidKeys() {
  const vapidSeed =
    process.env.VAPID_SEED?.trim() ||
    process.env.OWNER_PASSWORD?.trim() ||
    `${firebaseConfig.projectId}:${firebaseConfig.appId}`;
  for (let attempt = 0; attempt < 16; attempt++) {
    try {
      const ecdh = crypto.createECDH('prime256v1');
      const seed = crypto
        .createHash('sha256')
        .update(`bailey-push-vapid:${vapidSeed}:${firebaseConfig.projectId}:${firebaseConfig.appId}:${attempt}`)
        .digest();
      ecdh.setPrivateKey(seed);
      const publicKey = ecdh.getPublicKey(undefined, 'uncompressed').toString('base64url');
      const privateKey = ecdh.getPrivateKey().toString('base64url');
      return { publicKey, privateKey };
    } catch {
      // Retry with next seed suffix if scalar is out of P-256 range
    }
  }
  return webpush.generateVAPIDKeys();
}

const VAPID_KEYS = buildDeterministicVapidKeys();
webpush.setVapidDetails(
  `mailto:${OWNER_TARGET_EMAIL}`,
  VAPID_KEYS.publicKey,
  VAPID_KEYS.privateKey,
);

function hashEndpointId(endpoint: string): string {
  return crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 64);
}

async function sendPushAlertToOwner(payload: {
  title: string;
  body: string;
  tag: string;
  url?: string;
}): Promise<{ activeCount: number; sent: number; failed: number }> {
  const subsSnap = await getDocs(
    query(
      collection(db, 'pushSubscriptions'),
      where('status', '==', 'active'),
      limit(25),
    ),
  );
  if (subsSnap.empty) {
    return { activeCount: 0, sent: 0, failed: 0 };
  }

  let sent = 0;
  let failed = 0;
  const serialized = JSON.stringify({
    title: payload.title,
    body: payload.body,
    tag: payload.tag,
    url: payload.url || '/#owner-login',
  });

  await Promise.all(
    subsSnap.docs.map(async (subDoc) => {
      const data = subDoc.data() as Record<string, unknown>;
      const endpoint = typeof data.endpoint === 'string' ? data.endpoint : '';
      const p256dh = typeof data.p256dh === 'string' ? data.p256dh : '';
      const auth = typeof data.auth === 'string' ? data.auth : '';
      if (!endpoint || !p256dh || !auth) return;

      try {
        await webpush.sendNotification(
          { endpoint, keys: { p256dh, auth } },
          serialized,
          { TTL: 3600 },
        );
        sent += 1;
      } catch (err: unknown) {
        failed += 1;
        const statusCode =
          typeof err === 'object' && err !== null && 'statusCode' in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await updateDoc(doc(db, 'pushSubscriptions', subDoc.id), {
            status: 'disabled',
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
      }
    }),
  );

  return { activeCount: subsSnap.size, sent, failed };
}

const CODE_ROOT_FILES = [
  'index.html',
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
  'firestore.rules',
  'firebase-blueprint.json',
  'server.ts',
];

const TEXT_CODE_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.css',
  '.html',
  '.json',
  '.rules',
]);

function collectSourceFilePaths(rootDir: string): string[] {
  const results: string[] = [];

  for (const rel of CODE_ROOT_FILES) {
    const abs = path.join(rootDir, rel);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      results.push(rel);
    }
  }

  function walkSrc(currentAbs: string, relPrefix: string) {
    if (!fs.existsSync(currentAbs)) return;
    const entries = fs.readdirSync(currentAbs, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist') {
        continue;
      }
      const nextRel = path.posix.join(relPrefix, entry.name);
      const nextAbs = path.join(currentAbs, entry.name);
      if (entry.isDirectory()) {
        walkSrc(nextAbs, nextRel);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (TEXT_CODE_EXTENSIONS.has(ext)) {
          results.push(nextRel);
        }
      }
    }
  }

  walkSrc(path.join(rootDir, 'src'), 'src');
  return results.sort((a, b) => a.localeCompare(b));
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function redactConfidentialSource(rawContent: string): {
  content: string;
  redactedCount: number;
} {
  let content = rawContent;
  let redactedCount = 0;

  const replacePattern = (pattern: RegExp, label: string) => {
    content = content.replace(pattern, () => {
      redactedCount += 1;
      return `<<BLUR:${label}>>`;
    });
  };

  // Firebase credentials & project identifiers
  const secretLiterals: { val?: string; label: string }[] = [
    { val: firebaseConfig.apiKey, label: 'FIREBASE_API_KEY_REDACTED' },
    { val: firebaseConfig.firestoreDatabaseId, label: 'FIRESTORE_DB_ID_REDACTED' },
    { val: firebaseConfig.appId, label: 'FIREBASE_APP_ID_REDACTED' },
    { val: firebaseConfig.oAuthClientId, label: 'OAUTH_CLIENT_ID_REDACTED' },
    { val: firebaseConfig.messagingSenderId, label: 'FIREBASE_SENDER_ID_REDACTED' },
    { val: firebaseConfig.authDomain, label: 'FIREBASE_AUTH_DOMAIN_REDACTED' },
    { val: firebaseConfig.storageBucket, label: 'FIREBASE_STORAGE_BUCKET_REDACTED' },
    { val: firebaseConfig.projectId, label: 'FIREBASE_PROJECT_ID_REDACTED' },
  ];

  const seen = new Set<string>();
  for (const item of secretLiterals) {
    if (item.val && item.val.length >= 4 && !seen.has(item.val)) {
      seen.add(item.val);
      replacePattern(new RegExp(escapeRegExp(item.val), 'g'), item.label);
    }
  }

  // Catch any generic Google/Firebase API key shapes
  const googleKeyPrefix = 'AI' + 'za';
  replacePattern(new RegExp(`${googleKeyPrefix}[0-9A-Za-z_-]{20,}`, 'g'), 'API_KEY_REDACTED');

  // Redact any live environment secrets if referenced by value
  const sensitiveEnvKeys = [
    'OWNER_PASSWORD',
    'GEMINI_API_KEY',
    'RESEND_API_KEY',
    'SMTP_PASS',
    'SMTP_USER',
    'OWNER_NOTIFICATION_EMAIL',
  ];
  for (const key of sensitiveEnvKeys) {
    const val = process.env[key]?.trim();
    if (val && val.length >= 6 && !/^(MY_|YOUR_|CHANGE_ME)/i.test(val)) {
      replacePattern(new RegExp(escapeRegExp(val), 'g'), `${key}_REDACTED`);
    }
  }

  return { content, redactedCount };
}

async function getScheduleAndSlotsFromDb() {
  const [schedSnap, slotsSnap] = await Promise.all([
    getDoc(doc(db, 'availability', 'schedule')),
    getDocs(
      query(
        collection(db, 'bookedSlots'),
        where('status', 'in', ['confirmed', 'cancelled']),
        limit(200),
      ),
    ),
  ]);
  const schedule = normalizeAvailabilitySchedule(
    schedSnap.exists() ? (schedSnap.data() as Record<string, unknown>) : undefined,
  );
  const bookedSlots: BookedSlotRecord[] = slotsSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      bookingId: typeof data.bookingId === 'string' ? data.bookingId : d.id,
      date: typeof data.date === 'string' ? data.date : '',
      startTime: typeof data.startTime === 'string' ? data.startTime : '',
      durationMinutes:
        typeof data.durationMinutes === 'number' ? data.durationMinutes : 120,
      status: data.status === 'cancelled' ? 'cancelled' : 'confirmed',
    };
  });
  return { schedule, bookedSlots };
}

function normalizePhoneForMatch(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0044') && digits.length >= 13) {
    return `0${digits.slice(4)}`;
  }
  if (digits.startsWith('44') && digits.length >= 11) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

function computeClientReviewOwnerHash(email: string, phone: string): string {
  const cleanEmail = email.trim().toLowerCase();
  const normPhone = normalizePhoneForMatch(phone);
  return crypto
    .createHash('sha256')
    .update(`bailey-review-owner:${cleanEmail}|${normPhone}`)
    .digest('hex');
}

function mapClientReviewDoc(id: string, data: Record<string, unknown>) {
  const createdAtMs = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
  return {
    id,
    name: typeof data.name === 'string' ? data.name : 'Client',
    street: typeof data.street === 'string' ? data.street : '',
    service: typeof data.service === 'string' ? data.service : '',
    rating: typeof data.rating === 'number' ? data.rating : 5,
    comment: typeof data.comment === 'string' ? data.comment : '',
    allowComments: data.allowComments !== false,
    createdAtMs,
  };
}

function doesReviewMatchClient(
  reviewData: Record<string, unknown>,
  clientOwnerHash: string,
  clientBookings: Array<{ name: string; street: string }>,
): boolean {
  const docHash = typeof reviewData.ownerHash === 'string' ? reviewData.ownerHash.trim() : '';
  if (docHash.length >= 16) {
    return docHash === clientOwnerHash;
  }
  const revName = typeof reviewData.name === 'string' ? reviewData.name.trim().toLowerCase() : '';
  const revStreet =
    typeof reviewData.street === 'string' ? reviewData.street.trim().toLowerCase() : '';
  if (!revName || !revStreet) return false;

  return clientBookings.some((b) => {
    const bStreet = b.street.trim().toLowerCase();
    const bFullName = b.name.trim().toLowerCase();
    const bFirstName = bFullName.split(/\s+/)[0] || bFullName;
    if (bStreet !== revStreet) return false;
    return revName === bFullName || revName === bFirstName;
  });
}

async function deleteReviewAndComments(reviewId: string) {
  const commentsSnap = await getDocs(
    query(
      collection(db, 'reviews', reviewId, 'comments'),
      where('status', '==', 'public'),
      limit(25),
    ),
  );
  for (const commentDoc of commentsSnap.docs) {
    await deleteDoc(doc(db, 'reviews', reviewId, 'comments', commentDoc.id));
  }
  await deleteDoc(doc(db, 'reviews', reviewId));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(express.static(path.resolve(__dirname, 'public')));

  let emailSchedulerRunning = false;
  let scheduledSweepTimer: ReturnType<typeof setTimeout> | null = null;
  let lastCatchupSweepMs = 0;
  const activeConfirmBookings = new Set<string>();
  const inFlightEmailClaims = new Set<string>();

  function scheduleNextEmailSweep(delayMs = 10_000) {
    const safeDelay = Math.max(500, Math.min(10_000, Math.round(delayMs)));
    if (scheduledSweepTimer) {
      clearTimeout(scheduledSweepTimer);
      scheduledSweepTimer = null;
    }
    scheduledSweepTimer = setTimeout(() => {
      scheduledSweepTimer = null;
      void runScheduledClientEmails().catch(() => {});
    }, safeDelay);
  }

  function triggerThrottledEmailSweep(req?: Request) {
    const now = Date.now();
    if (emailSchedulerRunning || now - lastCatchupSweepMs < 8_000) {
      return;
    }
    lastCatchupSweepMs = now;
    void runScheduledClientEmails(req).catch(() => {});
  }

  // Global automatic sweep on any incoming web request (keeps container active and sweeps on demand)
  app.use((req: Request, _res: Response, next: NextFunction) => {
    triggerThrottledEmailSweep(req);
    next();
  });

  async function loadLatestNormalizedSiteContent() {
    let siteSnapData: Record<string, unknown> | undefined;
    try {
      const siteSnap = await getDoc(doc(db, 'siteContent', 'config'));
      if (siteSnap.exists()) siteSnapData = siteSnap.data() as Record<string, unknown>;
    } catch {
      // Fallback cleanly
    }
    const normalized = normalizeSiteContent(siteSnapData);
    latestEmailBranding = normalized.emailCustomization;
    return normalized;
  }

  function formatGBP(amount: number): string {
    return `£${Number(amount).toFixed(2)}`;
  }

  function formatGBPCompact(amount: number): string {
    const rounded = Number(Number(amount).toFixed(2));
    return Number.isInteger(rounded) ? `£${rounded}` : `£${rounded.toFixed(2)}`;
  }

  function applyBookingTokens(
    tpl: string,
    vars: {
      clientName: string;
      serviceStr: string;
      dateStr: string;
      timeStr: string;
      priceGBP: number;
      payRef: string;
      oldDateStr?: string;
      oldTimeStr?: string;
      businessName?: string;
    },
  ) {
    const rounded = Number(Number(vars.priceGBP).toFixed(2));
    const priceToken = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
    return tpl
      .replace(/\{name\}/g, vars.clientName)
      .replace(/\{service\}/g, vars.serviceStr)
      .replace(/\{date\}/g, vars.dateStr)
      .replace(/\{startTime\}/g, vars.timeStr)
      .replace(/\{oldDate\}/g, vars.oldDateStr ?? vars.dateStr)
      .replace(/\{oldStartTime\}/g, vars.oldTimeStr ?? vars.timeStr)
      .replace(/\{businessName\}/g, vars.businessName ?? "Bailey's car interior cleaning service ®")
      .replace(/\{price\}/g, priceToken)
      .replace(/\{ref\}/g, vars.payRef);
  }

  interface BookingLoyaltyDetails {
    tier: number;
    badgeTierLabel: string;
    tierName: string;
    completedCleansCount: number;
    standardPriceGBP: number;
    clientPriceGBP: number;
    savedOnBookingGBP: number;
    nextCleanDiscountGBP: number;
    lifetimeSavedGBP: number;
    clientTierLine: string;
    clientSavingsLine: string;
    clientPriceLine: string;
    ownerTierLine: string;
    ownerSavingsLine: string;
    ownerPriceLine: string;
  }

  function inferStandardPackagePriceGBP(
    site: ReturnType<typeof normalizeSiteContent>,
    durationMinutes: number,
    serviceStr: string,
  ): number {
    const matchedPkg = site.packages.find((pkg) => pkg.durationMinutes === durationMinutes);
    if (matchedPkg) return Number(matchedPkg.priceGBP.toFixed(2));
    const lowerService = serviceStr.toLowerCase();
    const isDeep = durationMinutes >= 150 || lowerService.includes('deep') || lowerService.includes('180');
    const sorted = [...site.packages].sort((a, b) => a.durationMinutes - b.durationMinutes);
    if (sorted.length > 0) {
      return Number((isDeep ? sorted[sorted.length - 1].priceGBP : sorted[0].priceGBP).toFixed(2));
    }
    return isDeep ? 15 : 10;
  }

  function buildBookingLoyaltyDetails(params: {
    completedCleansCount: number;
    standardPriceGBP: number;
    clientPriceGBP: number;
    historicalSavedGBP?: number;
    currentCountedInCompleted?: boolean;
  }): BookingLoyaltyDetails {
    const tierInfo = getTierInfo(params.completedCleansCount);
    const standardPriceGBP = Number(params.standardPriceGBP.toFixed(2));
    const clientPriceGBP = Number(params.clientPriceGBP.toFixed(2));
    const savedOnBookingGBP = Math.max(0, Number((standardPriceGBP - clientPriceGBP).toFixed(2)));
    const lifetimeSavedGBP = Number(
      (
        (params.historicalSavedGBP ?? 0) +
        (params.currentCountedInCompleted ? 0 : savedOnBookingGBP)
      ).toFixed(2),
    );
    const cleanWord = tierInfo.completedCleanings === 1 ? 'clean' : 'cleans';

    const clientTierLine = `${tierInfo.badgeName} (${tierInfo.completedCleanings} completed ${cleanWord})`;
    let clientSavingsLine = '';
    if (savedOnBookingGBP > 0) {
      clientSavingsLine = `${formatGBP(savedOnBookingGBP)} off this clean${
        lifetimeSavedGBP > savedOnBookingGBP
          ? ` (${formatGBP(lifetimeSavedGBP)} total lifetime savings)`
          : ''
      }`;
    } else if (lifetimeSavedGBP > 0) {
      clientSavingsLine = `${formatGBP(0)} applied on this booking (${formatGBP(
        lifetimeSavedGBP,
      )} lifetime loyalty value · log in to Client Log In before booking to save ${formatGBP(
        tierInfo.discountGBP,
      )} per clean)`;
    } else {
      const nextTierDiscount = getDiscountForTier(tierInfo.tier + 1);
      clientSavingsLine =
        tierInfo.discountGBP > 0
          ? `${formatGBP(
              0,
            )} on this booking (Use Client Log In when rebooking to unlock ${formatGBP(
              tierInfo.discountGBP,
            )} off your next clean!)`
          : `${formatGBP(
              0,
            )} on this booking (Complete your first clean to unlock Tier 2 savings of ${formatGBP(
              nextTierDiscount,
            )} off—up to £3.50 off at Tier 50!)`;
    }

    const clientPriceLine =
      savedOnBookingGBP > 0
        ? `${formatGBP(clientPriceGBP)} (Reduced from ${formatGBP(standardPriceGBP)} standard price)`
        : `${formatGBP(clientPriceGBP)} (Standard price)`;

    const ownerTierLine = `${tierInfo.badgeName} (${tierInfo.completedCleanings} completed ${cleanWord})`;
    const ownerSavingsLine =
      savedOnBookingGBP > 0
        ? `${formatGBP(savedOnBookingGBP)} saved on this clean (Next clean discount: ${formatGBP(
            tierInfo.discountGBP,
          )})`
        : `${formatGBP(0)} applied on this booking (Eligible tier discount: ${formatGBP(
            tierInfo.discountGBP,
          )})`;
    const ownerPriceLine =
      savedOnBookingGBP > 0
        ? `${formatGBP(clientPriceGBP)} for client (Standard ${formatGBP(standardPriceGBP)})`
        : `${formatGBP(clientPriceGBP)} for client (Standard price)`;

    return {
      tier: tierInfo.tier,
      badgeTierLabel: tierInfo.badgeTierLabel,
      tierName: tierInfo.badgeName,
      completedCleansCount: tierInfo.completedCleanings,
      standardPriceGBP,
      clientPriceGBP,
      savedOnBookingGBP,
      nextCleanDiscountGBP: tierInfo.discountGBP,
      lifetimeSavedGBP,
      clientTierLine,
      clientSavingsLine,
      clientPriceLine,
      ownerTierLine,
      ownerSavingsLine,
      ownerPriceLine,
    };
  }

  async function resolveBookingLoyaltyDetails(
    bookingId: string,
    data: Record<string, unknown>,
    site: ReturnType<typeof normalizeSiteContent>,
    preloadedDocs?: Array<{ id: string; data: () => Record<string, unknown> }>,
  ): Promise<BookingLoyaltyDetails> {
    const serviceStr =
      typeof data.service === 'string' && data.service.trim()
        ? data.service.trim()
        : 'Car Interior Clean';
    const durationMinutes =
      typeof data.durationMinutes === 'number' && Number.isFinite(data.durationMinutes)
        ? data.durationMinutes
        : serviceStr.toLowerCase().includes('deep') || serviceStr.includes('180')
        ? 180
        : 120;
    const standardPriceGBP = inferStandardPackagePriceGBP(site, durationMinutes, serviceStr);
    const clientPriceGBP =
      typeof data.priceGBP === 'number' && Number.isFinite(data.priceGBP)
        ? Number(data.priceGBP.toFixed(2))
        : standardPriceGBP;

    const clientEmail = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
    const clientPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
    const normClientPhone = clientPhone ? normalizePhoneForMatch(clientPhone) : '';

    let completedCleansCount = 0;
    let historicalSavedGBP = 0;
    let currentCountedInCompleted = false;

    if (clientEmail && clientEmail.includes('@')) {
      try {
        const docs = preloadedDocs
          ? preloadedDocs
          : (
              await getDocs(
                query(
                  collection(db, 'bookings'),
                  where('status', '==', 'confirmed'),
                  limit(500),
                ),
              )
            ).docs;

        const nowMs = Date.now();
        const completedMatches: Array<{
          id: string;
          date: string;
          startTime: string;
          durationMinutes: number;
          priceGBP: number;
          service: string;
        }> = [];

        for (const docSnap of docs) {
          const docData = docSnap.data();
          const status = typeof docData.status === 'string' ? docData.status : '';
          if (status !== 'confirmed' && status !== 'completed') continue;

          const dbEmail = typeof docData.email === 'string' ? docData.email.trim().toLowerCase() : '';
          if (!dbEmail || dbEmail !== clientEmail) continue;

          const dbPhone = typeof docData.phone === 'string' ? docData.phone.trim() : '';
          const normDbPhone = dbPhone ? normalizePhoneForMatch(dbPhone) : '';
          if (normClientPhone && normDbPhone && normClientPhone !== normDbPhone) continue;

          const dateStr = typeof docData.date === 'string' ? docData.date : '';
          const startTimeStr = typeof docData.startTime === 'string' ? docData.startTime : '09:00';
          const docDuration =
            typeof docData.durationMinutes === 'number' && Number.isFinite(docData.durationMinutes)
              ? docData.durationMinutes
              : 120;
          const endMs = dateStr
            ? parseLondonDateTimeMs(dateStr, startTimeStr) + docDuration * 60_000
            : Number.MAX_SAFE_INTEGER;
          const explicitlyCompleted = docData.isCompleted === true || docData.status === 'completed';
          const pastAppointment = Number.isFinite(endMs) && endMs <= nowMs;
          if (!explicitlyCompleted && !pastAppointment) continue;

          const docService = typeof docData.service === 'string' ? docData.service : '';
          const docStandard = inferStandardPackagePriceGBP(site, docDuration, docService);
          const docPrice =
            typeof docData.priceGBP === 'number' && Number.isFinite(docData.priceGBP)
              ? docData.priceGBP
              : docStandard;

          if (docSnap.id === bookingId) {
            currentCountedInCompleted = true;
          }
          completedMatches.push({
            id: docSnap.id,
            date: dateStr,
            startTime: startTimeStr,
            durationMinutes: docDuration,
            priceGBP: docPrice,
            service: docService,
          });
        }

        completedMatches.sort((a, b) =>
          `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
        );
        completedCleansCount = completedMatches.length;

        completedMatches.forEach((rec, idx) => {
          const tierAtVisit = Math.min(50, idx + 1);
          const tierDiscount = getDiscountForTier(tierAtVisit);
          const recStd = inferStandardPackagePriceGBP(site, rec.durationMinutes, rec.service);
          const actualSaved = Math.max(0, Number((recStd - rec.priceGBP).toFixed(2)));
          historicalSavedGBP = Number(
            (historicalSavedGBP + Math.max(actualSaved, tierDiscount)).toFixed(2),
          );
        });
      } catch (err) {
        console.error('[Loyalty Email Lookup Warning]', err);
      }
    }

    return buildBookingLoyaltyDetails({
      completedCleansCount,
      standardPriceGBP,
      clientPriceGBP,
      historicalSavedGBP,
      currentCountedInCompleted,
    });
  }

  function buildClientBookedEmailContent(
    site: ReturnType<typeof normalizeSiteContent>,
    v: {
      clientName: string;
      dateStr: string;
      timeStr: string;
      houseStr: string;
      streetStr: string;
      carStr: string;
      serviceStr: string;
      priceGBP: number;
      payRef: string;
      loyalty?: BookingLoyaltyDetails;
    },
  ) {
    const loyalty =
      v.loyalty ??
      buildBookingLoyaltyDetails({
        completedCleansCount: 0,
        standardPriceGBP: v.priceGBP,
        clientPriceGBP: v.priceGBP,
      });
    const monzoPayUrl = buildMonzoPayUrl(site.monzoPayment.monzoMeInput, v.priceGBP, v.payRef);
    const subject = `💳 You Have Booked! Pay Bailey via Monzo.me (${formatGBPCompact(v.priceGBP)}) · ${v.dateStr} at ${v.timeStr}`;
    const text = [
      `Hi ${v.clientName},`,
      ``,
      `You have booked a car interior clean with ${site.businessFullName}!`,
      ``,
      monzoPayUrl
        ? `Pay Bailey via Monzo.me using this link:\n${monzoPayUrl}`
        : `Please check the website or email ${site.contact.email} (or Telegram ${site.contact.telegramHandle}) to get his Monzo.me link (Ref: ${v.payRef}).`,
      ``,
      `Provisional Booking Details:`,
      `• Service: ${v.serviceStr}`,
      `• Service Price For You: ${loyalty.clientPriceLine}`,
      `• Loyalty Tier: ${loyalty.clientTierLine}`,
      `• Your Savings: ${loyalty.clientSavingsLine}`,
      `• Date & Time: ${v.dateStr} at ${v.timeStr}`,
      `• Driveway Address: ${`${v.houseStr} ${v.streetStr}`.trim()}`,
      `• Vehicle: ${v.carStr}`,
      `• Payment Reference: ${v.payRef}`,
      ``,
      `Important next steps:`,
      `1. Pay ${formatGBP(v.priceGBP)} via the Monzo.me link above (reference: ${v.payRef}).`,
      `2. Tap "I've Paid via Monzo.me — Notify Bailey to Confirm" on the website booking pass or pop-up.`,
      `3. Your slot is a provisional hold only and is NOT officially confirmed until Bailey confirms payment and sends your official confirmation email.`,
      ``,
      `Remember: ${site.monzoPayment.noRefundWarning}`,
      `Questions? Email ${site.contact.email} or message ${site.contact.telegramHandle} on Telegram.`,
    ].join('\n');
    return { subject, text };
  }

  function buildClientConfirmEmailContent(
    site: ReturnType<typeof normalizeSiteContent>,
    v: {
      clientName: string;
      clientEmail: string;
      clientPhone: string;
      dateStr: string;
      timeStr: string;
      houseStr: string;
      streetStr: string;
      carStr: string;
      serviceStr: string;
      priceGBP: number;
      payRef: string;
      methodLabel: string;
      loyalty?: BookingLoyaltyDetails;
    },
  ) {
    const loyalty =
      v.loyalty ??
      buildBookingLoyaltyDetails({
        completedCleansCount: 0,
        standardPriceGBP: v.priceGBP,
        clientPriceGBP: v.priceGBP,
      });
    const tokenVars = {
      ...v,
      businessName: site.businessFullName,
    };
    const subject = applyBookingTokens(site.monzoPayment.clientConfirmEmailSubject, tokenVars);
    const introLine = applyBookingTokens(site.monzoPayment.clientConfirmEmailNote, tokenVars);
    const signOff = (site.emailCustomization?.confirmSignOff || 'Thank you!').trim();
    const text = [
      `Hi ${v.clientName},`,
      ``,
      introLine,
      ``,
      `Official Appointment Summary:`,
      `• Status: Paid (${formatGBP(v.priceGBP)} · ${v.methodLabel}) — Officially Confirmed`,
      `• Payment Reference: ${v.payRef}`,
      `• Date & Time: ${v.dateStr} at ${v.timeStr}`,
      `• Package: ${v.serviceStr}`,
      `• Service Price For You: ${loyalty.clientPriceLine}`,
      `• Loyalty Tier: ${loyalty.clientTierLine}`,
      `• Your Savings: ${loyalty.clientSavingsLine}`,
      `• Driveway Address: ${`${v.houseStr} ${v.streetStr}`.trim()}`,
      `• Vehicle: ${v.carStr}`,
      ``,
      `Quick day-of reminders:`,
      `• ${site.bookingFlow.dayOfChecklistLine}`,
      ``,
      `Need to view or cancel? Use Client Log In with your booking email (${v.clientEmail}) and phone number (${v.clientPhone}). Remember: ${site.monzoPayment.noRefundWarning}`,
      ``,
      signOff,
      `${site.businessFullName}`,
      `Email: ${site.contact.email} | Telegram: ${site.contact.telegramHandle}`,
    ].join('\n');
    return { subject, text };
  }

  function buildClientRescheduleEmailContent(
    site: ReturnType<typeof normalizeSiteContent>,
    v: {
      clientName: string;
      clientEmail: string;
      clientPhone: string;
      dateStr: string;
      timeStr: string;
      oldDateStr: string;
      oldTimeStr: string;
      houseStr: string;
      streetStr: string;
      carStr: string;
      serviceStr: string;
      priceGBP: number;
      payRef: string;
      isPaid: boolean;
      loyalty?: BookingLoyaltyDetails;
    },
  ) {
    const loyalty =
      v.loyalty ??
      buildBookingLoyaltyDetails({
        completedCleansCount: 0,
        standardPriceGBP: v.priceGBP,
        clientPriceGBP: v.priceGBP,
      });
    const ec = site.emailCustomization;
    const tokenVars = {
      clientName: v.clientName,
      serviceStr: v.serviceStr,
      dateStr: v.dateStr,
      timeStr: v.timeStr,
      oldDateStr: v.oldDateStr,
      oldTimeStr: v.oldTimeStr,
      priceGBP: v.priceGBP,
      payRef: v.payRef,
      businessName: site.businessFullName,
    };
    const subject = applyBookingTokens(ec.clientRescheduleSubject, tokenVars);
    const intro = applyBookingTokens(ec.clientRescheduleIntro, tokenVars);
    const note = applyBookingTokens(ec.clientRescheduleNote, tokenVars);
    const text = [
      `Hi ${v.clientName},`,
      ``,
      intro,
      ``,
      `Updated Appointment Summary:`,
      `• New Date & Time: ${v.dateStr} at ${v.timeStr} (Previous: ${v.oldDateStr} at ${v.oldTimeStr})`,
      `• Status: ${v.isPaid ? `Paid (${formatGBP(v.priceGBP)}) — Officially Confirmed` : `Awaiting Payment Confirmation (Ref ${v.payRef})`}`,
      `• Service: ${v.serviceStr}`,
      `• Service Price For You: ${loyalty.clientPriceLine}`,
      `• Loyalty Tier: ${loyalty.clientTierLine}`,
      `• Your Savings: ${loyalty.clientSavingsLine}`,
      `• Driveway Address: ${`${v.houseStr} ${v.streetStr}`.trim()}`,
      `• Vehicle: ${v.carStr}`,
      `• Payment Reference: ${v.payRef}`,
      ``,
      note,
      ``,
      `Thank you!`,
      `${site.businessFullName}`,
      `Email: ${site.contact.email} | Telegram: ${site.contact.telegramHandle}`,
    ].join('\n');
    return { subject, text };
  }

  function buildOwnerRescheduleEmailContent(
    site: ReturnType<typeof normalizeSiteContent>,
    v: {
      clientName: string;
      clientEmail: string;
      clientPhone: string;
      dateStr: string;
      timeStr: string;
      oldDateStr: string;
      oldTimeStr: string;
      houseStr: string;
      streetStr: string;
      carStr: string;
      serviceStr: string;
      priceGBP: number;
      payRef: string;
      clientEmailStatusLine: string;
      loyalty?: BookingLoyaltyDetails;
    },
  ) {
    const loyalty =
      v.loyalty ??
      buildBookingLoyaltyDetails({
        completedCleansCount: 0,
        standardPriceGBP: v.priceGBP,
        clientPriceGBP: v.priceGBP,
      });
    const ec = site.emailCustomization;
    const tokenVars = {
      clientName: v.clientName,
      serviceStr: v.serviceStr,
      dateStr: v.dateStr,
      timeStr: v.timeStr,
      oldDateStr: v.oldDateStr,
      oldTimeStr: v.oldTimeStr,
      priceGBP: v.priceGBP,
      payRef: v.payRef,
      businessName: site.businessFullName,
    };
    const subject = applyBookingTokens(ec.ownerRescheduleSubject, tokenVars);
    const intro = applyBookingTokens(ec.ownerRescheduleIntro, tokenVars);
    const note = applyBookingTokens(ec.ownerRescheduleNote, tokenVars);
    const text = [
      intro,
      ``,
      `Rescheduled Booking Details:`,
      `• Client: ${v.clientName} (${v.clientPhone} · ${v.clientEmail})`,
      `• New Slot: ${v.dateStr} at ${v.timeStr} (was ${v.oldDateStr} at ${v.oldTimeStr})`,
      `• Address: ${`${v.houseStr} ${v.streetStr}`.trim()}`,
      `• Car: ${v.carStr}`,
      `• Package: ${v.serviceStr} (${formatGBP(v.priceGBP)} · Ref ${v.payRef})`,
      `• Client Loyalty Tier: ${loyalty.ownerTierLine}`,
      `• Client Savings: ${loyalty.ownerSavingsLine}`,
      `• Service Price For Client: ${loyalty.ownerPriceLine}`,
      `• Client Email Status: ${v.clientEmailStatusLine}`,
      ``,
      note,
    ].join('\n');
    return { subject, text };
  }

  type ClientEmailKind = 'client_booked' | 'client_confirm';

  async function dispatchSingleClientEmailForBooking(
    bookingId: string,
    data: Record<string, unknown>,
    kind: ClientEmailKind,
    site: ReturnType<typeof normalizeSiteContent>,
    baseUrl: string,
    opts?: {
      bypassScheduleDisabled?: boolean;
      preloadedDocs?: Array<{ id: string; data: () => Record<string, unknown> }>;
    },
  ): Promise<{ sent: boolean; entry?: EmailLogEntry; reason?: string }> {
    const clientEmail = typeof data.email === 'string' ? data.email.trim() : '';
    if (!clientEmail || !clientEmail.includes('@')) {
      return { sent: false, reason: 'No valid client email on booking.' };
    }

    const claimKey = `${bookingId}:${kind}`;
    if (inFlightEmailClaims.has(claimKey)) {
      return { sent: false, reason: 'Already sending.' };
    }
    inFlightEmailClaims.add(claimKey);

    try {
      const es = site.emailSchedule;
      const clientName =
        typeof data.name === 'string' && data.name.trim() ? data.name.trim() : 'Client';
      const clientPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
      const dateStr = typeof data.date === 'string' ? data.date : '';
      const timeStr = typeof data.startTime === 'string' ? data.startTime : '';
      const houseStr = typeof data.houseNumber === 'string' ? data.houseNumber : '';
      const streetStr = typeof data.street === 'string' ? data.street : '';
      const carStr = typeof data.carMakeModel === 'string' ? data.carMakeModel : '';
      const serviceStr =
        typeof data.service === 'string' && data.service.trim()
          ? data.service.trim()
          : 'Car Interior Clean';
      const priceGBP = typeof data.priceGBP === 'number' ? data.priceGBP : 10;
      const payRef =
        typeof data.paymentReference === 'string' && data.paymentReference.trim()
          ? data.paymentReference.trim()
          : generatePaymentReference(bookingId);
      const methodLabel = formatPaymentMethodLabel(
        typeof data.paymentMethod === 'string' ? data.paymentMethod : 'monzo',
      );
      const loyalty = await resolveBookingLoyaltyDetails(
        bookingId,
        data,
        site,
        opts?.preloadedDocs,
      );

      let subject = '';
      let text = '';
      let flagField: 'clientBookedEmailSent' | 'clientConfirmEmailSent';

      if (kind === 'client_booked') {
        if (!opts?.bypassScheduleDisabled && !es.clientBookedEnabled) {
          return { sent: false, reason: 'Disabled in Email Schedule.' };
        }
        const built = buildClientBookedEmailContent(site, {
          clientName,
          dateStr,
          timeStr,
          houseStr,
          streetStr,
          carStr,
          serviceStr,
          priceGBP,
          payRef,
          loyalty,
        });
        subject = built.subject;
        text = built.text;
        flagField = 'clientBookedEmailSent';
      } else {
        if (!opts?.bypassScheduleDisabled && !es.clientConfirmEnabled) {
          return { sent: false, reason: 'Disabled in Email Schedule.' };
        }
        const built = buildClientConfirmEmailContent(site, {
          clientName,
          clientEmail,
          clientPhone,
          dateStr,
          timeStr,
          houseStr,
          streetStr,
          carStr,
          serviceStr,
          priceGBP,
          payRef,
          methodLabel,
          loyalty,
        });
        subject = built.subject;
        text = built.text;
        flagField = 'clientConfirmEmailSent';
      }

      const entry = await sendEmailNotification(clientEmail, subject, text, {
        kind,
        allowEtherealPreview: true,
        baseUrl,
        contactEmail: site.contact.email,
      });

      if (entry.status !== 'failed') {
        await updateDoc(doc(db, 'bookings', bookingId), {
          [flagField]: true,
          updatedAt: serverTimestamp(),
        }).catch((err) => {
          console.error(`[Email Flag Update Error] ${bookingId} (${flagField}):`, err);
        });
      }

      return { sent: entry.status !== 'failed', entry };
    } finally {
      inFlightEmailClaims.delete(claimKey);
    }
  }

  async function runScheduledClientEmails(
    req?: Request,
    _opts?: { manualRun?: boolean },
  ) {
    const dispatched: Array<{ id: string; client: string; email: string; kind: string; status: string }> = [];
    if (emailSchedulerRunning) return dispatched;
    emailSchedulerRunning = true;
    lastCatchupSweepMs = Date.now();
    let nextSoonestWakeMs = 20_000;

    try {
      const bookingsSnap = await getDocs(
        query(
          collection(db, 'bookings'),
          where('status', '==', 'confirmed'),
          limit(200),
        ),
      );
      const site = await loadLatestNormalizedSiteContent();
      const es = site.emailSchedule;
      const now = Date.now();
      const baseUrl = getPublicAppBaseUrl(req);

      const considerWakeAt = (targetMs: number) => {
        if (!Number.isFinite(targetMs) || targetMs <= 0) return;
        const delta = targetMs - now;
        if (delta > 0 && delta < nextSoonestWakeMs) {
          nextSoonestWakeMs = Math.max(1000, delta + 250);
        }
      };

      for (const d of bookingsSnap.docs) {
        const bookingId = d.id;
        if (activeConfirmBookings.has(bookingId)) continue;

        const data = d.data() as Record<string, unknown>;
        const clientEmail = typeof data.email === 'string' ? data.email.trim() : '';
        if (!clientEmail || !clientEmail.includes('@')) continue;

        const clientName =
          typeof data.name === 'string' && data.name.trim() ? data.name.trim() : 'Client';
        const payStatus = normalizePaymentStatus(data.paymentStatus);
        const isPaid = payStatus === 'paid';

        const createdAtMs =
          data.createdAt && typeof (data.createdAt as Timestamp).toMillis === 'function'
            ? (data.createdAt as Timestamp).toMillis()
            : typeof data.createdAtMs === 'number' && data.createdAtMs > 0
            ? data.createdAtMs
            : typeof data.createdAt === 'number' && data.createdAt > 0
            ? data.createdAt
            : data.updatedAt && typeof (data.updatedAt as Timestamp).toMillis === 'function'
            ? (data.updatedAt as Timestamp).toMillis()
            : Date.now();

        const confirmedAtMs =
          data.paymentConfirmedAt && typeof (data.paymentConfirmedAt as Timestamp).toMillis === 'function'
            ? (data.paymentConfirmedAt as Timestamp).toMillis()
            : typeof data.paymentConfirmedAtMs === 'number' && data.paymentConfirmedAtMs > 0
            ? data.paymentConfirmedAtMs
            : typeof data.paymentConfirmedAt === 'number' && data.paymentConfirmedAt > 0
            ? data.paymentConfirmedAt
            : data.updatedAt && typeof (data.updatedAt as Timestamp).toMillis === 'function'
            ? (data.updatedAt as Timestamp).toMillis()
            : createdAtMs;

        // 1. Client Booked + Monzo.me Link
        // Wait at least 12s after booking creation so immediate /api/bookings/notify-booked never races and duplicates
        if (
          es.clientBookedEnabled &&
          data.clientBookedEmailSent !== true &&
          !inFlightEmailClaims.has(`${bookingId}:client_booked`) &&
          !isPaid &&
          createdAtMs > 0
        ) {
          const dueAtMs = Math.max(
            createdAtMs + es.clientBookedDelayMinutes * 60_000,
            createdAtMs + 12_000,
          );
          if (now >= dueAtMs) {
            const res = await dispatchSingleClientEmailForBooking(
              bookingId,
              data,
              'client_booked',
              site,
              baseUrl,
              { preloadedDocs: bookingsSnap.docs },
            );
            if (res.sent && res.entry) {
              dispatched.push({ id: bookingId, client: clientName, email: clientEmail, kind: 'client_booked', status: res.entry.status });
            }
          } else {
            considerWakeAt(dueAtMs);
          }
        }

        // 2. Official Client Confirmation after Bailey marks Paid
        if (
          es.clientConfirmEnabled &&
          data.clientConfirmEmailSent !== true &&
          !inFlightEmailClaims.has(`${bookingId}:client_confirm`) &&
          isPaid &&
          confirmedAtMs > 0
        ) {
          const dueAtMs = confirmedAtMs + es.clientConfirmDelayMinutes * 60_000;
          if (now >= dueAtMs) {
            const res = await dispatchSingleClientEmailForBooking(
              bookingId,
              data,
              'client_confirm',
              site,
              baseUrl,
              { preloadedDocs: bookingsSnap.docs },
            );
            if (res.sent && res.entry) {
              dispatched.push({ id: bookingId, client: clientName, email: clientEmail, kind: 'client_confirm', status: res.entry.status });
            }
          } else {
            considerWakeAt(dueAtMs);
          }
        }
      }
    } catch (err) {
      console.error('Error running scheduled client emails:', err);
    } finally {
      emailSchedulerRunning = false;
      scheduleNextEmailSweep(nextSoonestWakeMs);
    }
    return dispatched;
  }

  // Initial catch-up sweep 1 second after server start
  setTimeout(() => {
    void runScheduledClientEmails().catch(() => {});
  }, 1000);

  // Permanent recurring background sweep every 10 seconds that never terminates
  setInterval(() => {
    void runScheduledClientEmails().catch((err) => {
      console.error('[Email Scheduler] Heartbeat sweep error:', err);
    });
  }, 10_000);

  const sentEmailAuditKeys = new Set<string>();

  async function sendPendingClientEmails(forceBookingId?: string, forceAll?: boolean) {
    const results: Array<{ id: string; client: string; email: string; kind: string; status: string }> = [];
    try {
      const bookingsSnap = await getDocs(
        query(
          collection(db, 'bookings'),
          where('status', 'in', ['confirmed', 'cancelled']),
          limit(200),
        ),
      );

      const site = await loadLatestNormalizedSiteContent();
      const baseUrl = getPublicAppBaseUrl();

      for (const d of bookingsSnap.docs) {
        if (forceBookingId && d.id !== forceBookingId) continue;
        const data = d.data() as Record<string, unknown>;
        if (data.status !== 'confirmed') continue;

        const clientEmail = typeof data.email === 'string' ? data.email.trim() : '';
        if (!clientEmail || !clientEmail.includes('@')) continue;

        const bookingId = d.id;
        const clientName = typeof data.name === 'string' && data.name.trim() ? data.name.trim() : 'there';
        const clientPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
        const dateStr = typeof data.date === 'string' ? data.date : '';
        const timeStr = typeof data.startTime === 'string' ? data.startTime : '';
        const houseStr = typeof data.houseNumber === 'string' ? data.houseNumber : '';
        const streetStr = typeof data.street === 'string' ? data.street : '';
        const carStr = typeof data.carMakeModel === 'string' ? data.carMakeModel : '';
        const serviceStr = typeof data.service === 'string' ? data.service : 'Car Interior Clean';
        const priceGBP = typeof data.priceGBP === 'number' ? data.priceGBP : 15;
        const payRef =
          typeof data.paymentReference === 'string' && data.paymentReference.trim()
            ? data.paymentReference.trim()
            : generatePaymentReference(bookingId);
        const isPaid = normalizePaymentStatus(data.paymentStatus) === 'paid';
        const methodLabel = formatPaymentMethodLabel(
          typeof data.paymentMethod === 'string' ? data.paymentMethod : 'monzo',
        );

        if (isPaid) {
          const auditKey = `confirm:${bookingId}:${clientEmail}`;
          if (!forceBookingId && !forceAll && (data.clientConfirmEmailSent === true || sentEmailAuditKeys.has(auditKey))) continue;

          const loyalty = await resolveBookingLoyaltyDetails(
            bookingId,
            data,
            site,
            bookingsSnap.docs,
          );
          const { subject: confirmSubject, text: confirmBody } = buildClientConfirmEmailContent(site, {
            clientName,
            clientEmail,
            clientPhone,
            dateStr,
            timeStr,
            houseStr,
            streetStr,
            carStr,
            serviceStr,
            priceGBP,
            payRef,
            methodLabel,
            loyalty,
          });

          const entry = await sendEmailNotification(clientEmail, confirmSubject, confirmBody, {
            kind: 'client_confirm',
            allowEtherealPreview: true,
            baseUrl,
            contactEmail: site.contact.email,
          });
          if (entry.status !== 'failed') {
            sentEmailAuditKeys.add(auditKey);
            await updateDoc(doc(db, 'bookings', bookingId), {
              clientConfirmEmailSent: true,
              updatedAt: serverTimestamp(),
            }).catch(() => {});
          }
          results.push({ id: bookingId, client: clientName, email: clientEmail, kind: 'client_confirm', status: entry.status });
        } else {
          const auditKey = `booked:${bookingId}:${clientEmail}`;
          if (!forceBookingId && !forceAll && (data.clientBookedEmailSent === true || sentEmailAuditKeys.has(auditKey))) continue;

          const loyalty = await resolveBookingLoyaltyDetails(
            bookingId,
            data,
            site,
            bookingsSnap.docs,
          );
          const { subject: bookedSubject, text: bookedBody } = buildClientBookedEmailContent(site, {
            clientName,
            dateStr,
            timeStr,
            houseStr,
            streetStr,
            carStr,
            serviceStr,
            priceGBP,
            payRef,
            loyalty,
          });

          const entry = await sendEmailNotification(clientEmail, bookedSubject, bookedBody, {
            kind: 'client_booked',
            allowEtherealPreview: true,
            baseUrl,
          });
          sentEmailAuditKeys.add(auditKey);
          await updateDoc(doc(db, 'bookings', bookingId), {
            clientBookedEmailSent: true,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
          results.push({ id: bookingId, client: clientName, email: clientEmail, kind: 'client_booked', status: entry.status });
        }
      }
    } catch (err) {
      console.error('Error running sendPendingClientEmails:', err);
    }
    return results;
  }

  function mapClientBookingDoc(id: string, data: Record<string, unknown>) {
    return {
      id,
      name: typeof data.name === 'string' ? data.name : '',
      email: typeof data.email === 'string' ? data.email : '',
      phone: typeof data.phone === 'string' ? data.phone.trim() : '',
      houseNumber: typeof data.houseNumber === 'string' ? data.houseNumber : '',
      street: typeof data.street === 'string' ? data.street : '',
      carMakeModel: typeof data.carMakeModel === 'string' ? data.carMakeModel : '',
      service: typeof data.service === 'string' ? data.service : '',
      durationMinutes: typeof data.durationMinutes === 'number' ? data.durationMinutes : 120,
      priceGBP: typeof data.priceGBP === 'number' ? data.priceGBP : 5,
      date: typeof data.date === 'string' ? data.date : '',
      startTime: typeof data.startTime === 'string' ? data.startTime : '',
      notes: typeof data.notes === 'string' ? data.notes : '',
      status: (data.status === 'cancelled' ? 'cancelled' : 'confirmed') as 'confirmed' | 'cancelled',
      cancelToken: typeof data.cancelToken === 'string' ? data.cancelToken : '',
      paymentMethod:
        typeof data.paymentMethod === 'string' && data.paymentMethod
          ? data.paymentMethod
          : 'monzo',
      paymentStatus: normalizePaymentStatus(data.paymentStatus),
      paymentReference:
        typeof data.paymentReference === 'string' && data.paymentReference.trim()
          ? data.paymentReference.trim()
          : generatePaymentReference(id),
    };
  }

  async function lookupClientBookingsByEmailPhone(emailInput: string, phoneInput: string) {
    const cleanEmail = emailInput.trim().toLowerCase();
    const normPhone = normalizePhoneForMatch(phoneInput);
    const bookingsSnap = await getDocs(
      query(
        collection(db, 'bookings'),
        where('status', 'in', ['confirmed', 'cancelled']),
        limit(500),
      ),
    );
    const matched = bookingsSnap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        const dbEmail = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
        const dbPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
        if (!dbEmail || dbEmail !== cleanEmail) return null;
        if (!normPhone || normalizePhoneForMatch(dbPhone) !== normPhone) return null;
        return mapClientBookingDoc(d.id, data);
      })
      .filter((b): b is NonNullable<typeof b> => b !== null)
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'confirmed' ? -1 : 1;
        return `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);
      });

    const { schedule, bookedSlots } = await getScheduleAndSlotsFromDb();
    return { bookings: matched, schedule, bookedSlots };
  }

  app.get('/api/website-code', (_req: Request, res: Response) => {
    try {
      const rootDir = path.resolve(__dirname);
      const filePaths = collectSourceFilePaths(rootDir);
      const files = filePaths.map((relPath) => {
        const absPath = path.join(rootDir, relPath);
        const raw = fs.readFileSync(absPath, 'utf8');
        const { content, redactedCount } = redactConfidentialSource(raw);
        return {
          path: relPath,
          sizeBytes: Buffer.byteLength(raw, 'utf8'),
          redactedCount,
          content,
        };
      });
      res.json({ files });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not load website code.',
      });
    }
  });

  let cachedSiteKnowledge: {
    site: ReturnType<typeof normalizeSiteContent>;
    promptContext: string;
    expiresAt: number;
  } | null = null;
  const aiSearchCache = new Map<string, { fullText: string; expiresAt: number }>();

  let cachedGenAiClient: { apiKey: string; client: GoogleGenAI } | null = null;
  function getSharedGenAiClient(apiKey: string): GoogleGenAI {
    if (cachedGenAiClient && cachedGenAiClient.apiKey === apiKey) {
      return cachedGenAiClient.client;
    }
    const client = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedGenAiClient = { apiKey, client };
    return client;
  }

  function buildPromptContextForQuery(
    site: ReturnType<typeof normalizeSiteContent>,
    rawQuery = '',
  ): string {
    const qTokens = rawQuery
      .toLowerCase()
      .replace(/[^a-z0-9£\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2);

    const scoreMatch = (text: string): number => {
      if (qTokens.length === 0) return 0;
      const lower = text.toLowerCase();
      let score = 0;
      for (const tok of qTokens) {
        if (lower.includes(tok)) score += 1;
      }
      return score;
    };

    const packagesSummary = site.packages
      .map(
        (p) =>
          `${p.name} (£${p.priceGBP}, ${p.durationMinutes}m, ElectricSeatCleaner:${
            p.electricSeatCleaner ? 'Yes' : 'No'
          }): ${p.highlights.slice(0, 3).join('; ')}`,
      )
      .join(' | ');

    const matchedZones = site.interiorZones
      .map((z) => ({
        z,
        s: scoreMatch(`${z.name} ${z.clean120} ${z.clean180} ${z.careNote}`),
      }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 4)
      .map(
        ({ z }) =>
          `${z.name}: Basic=£${site.packages[0]?.priceGBP ?? 10}(${z.clean120}) | Deep=£${site.packages[1]?.priceGBP ?? 15}(${z.clean180}) | Care=${z.careNote}`,
      );

    const matchedFaqs = site.faqs
      .map((f) => ({ f, s: scoreMatch(`${f.question} ${f.answer}`) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map(({ f }) => `Q:${f.question} A:${f.answer}`);

    const rulesSummary = site.houseRules
      .map((r) => `${r.number}.${r.title}`)
      .join(', ');

    const streetsSummary = site.streets
      .map((s) => `${s.name} (${s.postcodeArea})`)
      .join(', ');

    const pkgPrices = site.packages.map((p) => `£${p.priceGBP}`).join(' or ');

    const lines = [
      `Business: ${site.businessFullName} (${site.brandName}) in ${site.heroBadgeLocation}.`,
      `Bailey: Age ${site.experienceStats.age}, ${site.experienceStats.season}, walks on foot with trolley (hoover 56-75dB, extension lead, Purdy & Figg natural cleaner).`,
      `Packages: ${packagesSummary}.`,
      `Covered Streets ONLY: ${streetsSummary}.`,
      `Limits: INTERIOR ONLY (no exterior wash, wax, polish, tyres, engine). Max 5-seat cars only (no 6/7-seaters, MPVs, vans). Adult home, off-road driveway, handbrake on, unlocked doors, plug socket. Weather: ${site.legalTerms.weatherPolicy}`,
      `Pay & Cancel: Pay ${pkgPrices} via Monzo.me + tap confirm button. Provisional until Bailey confirms. Cancel free via Client Log In; strictly non-refundable once paid; NO rescheduling.`,
      `Loyalty: 50 tiers (from £0.00 at Tier 1 up to £3.50 off/clean at Tier 50); Bronze(1-5), Silver(6-15), Gold(16-30), Titanium(31-45), Master(46-50). Top Loyal Clients leaderboard on Reviews & Client Log In.`,
      `Website Made With: Hand-Coding & Frameworks (React, TypeScript, Tailwind CSS, Express, Firestore). NO website builders used. Domain & URL from an AI company. NEVER mention Google AI tools or AI building the site.`,
      `Rules: ${rulesSummary}. Contact: ${site.contact.email} | Telegram: ${site.contact.telegramHandle}.`,
    ];

    if (matchedZones.length > 0) {
      lines.push(`Zones: ${matchedZones.join(' | ')}`);
    }
    if (matchedFaqs.length > 0) {
      lines.push(`FAQs: ${matchedFaqs.join(' | ')}`);
    }
    if (
      scoreMatch('compare competitor local garage valeter cheaper why choose') > 0 &&
      site.whyChooseMe.competitors.length > 0
    ) {
      lines.push(
        `Alternatives: ${site.whyChooseMe.competitors
          .map((c) => `${c.name}(${c.typicalPriceLabel}): ${c.myWinHeadline}`)
          .join(' | ')}`,
      );
    }

    return lines.join('\n');
  }

  function buildPromptContextFromSite(site: ReturnType<typeof normalizeSiteContent>): string {
    return buildPromptContextForQuery(site, '');
  }

  async function getCachedSiteContent(): Promise<ReturnType<typeof normalizeSiteContent>> {
    const now = Date.now();
    if (cachedSiteKnowledge && cachedSiteKnowledge.expiresAt > now) {
      return cachedSiteKnowledge.site;
    }
    let siteSnapData: Record<string, unknown> | undefined;
    try {
      const snap = await getDoc(doc(db, 'siteContent', 'config'));
      if (snap.exists()) {
        siteSnapData = snap.data() as Record<string, unknown>;
      }
    } catch {
      // Fallback cleanly to default normalized site content
    }
    const site = normalizeSiteContent(siteSnapData);
    latestEmailBranding = site.emailCustomization;
    const promptContext = buildPromptContextFromSite(site);
    cachedSiteKnowledge = {
      site,
      promptContext,
      expiresAt: now + 5 * 60_000,
    };
    return site;
  }

  function buildAiSystemInstruction(promptContext: string): string {
    return `Upbeat, friendly AI Overview for Bailey's car interior cleaning service ® (Urpeth Estate, DH2).
Voice: Warm, cheerful Urpeth neighbour cheering Bailey on; third-person ("Bailey rolls up...", "Bailey's Deep Clean..."); plain text ONLY (no asterisks/markdown).
STRICT TRUTH: Never invent or contradict FACTS (never allow exterior wash, 6/7-seaters, vans, refunds, rescheduling, uncovered streets, or say Google AI built the site).

Exact 5-line plain-text format (super concise for instant reading):
HEADLINE: <4-7 word lively headline>
SUMMARY: <1-2 punchy friendly sentences, 18-28 words max>
- <Crisp fact 1 (6-11 words)>
- <Crisp fact 2 (6-11 words)>
CTA: <page_id>|<2-4 word Title Case button> (page_id must be one of: home, services, why-choose-me, quiz, car-type, weather, rules, faq, book, client-login, gallery, reviews, legal, website-made-with, website-code)

FACTS:
${promptContext}`;
  }

  async function prewarmPopularSearches(): Promise<void> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return;
    try {
      const site = await getCachedSiteContent();
      const ai = getSharedGenAiClient(apiKey);
      const chips = (site.searchBar?.popularChips ?? []).slice(0, 6);
      // Warm 2 at a time so startup doesn't trigger concurrent Gemini rate limits
      for (let i = 0; i < chips.length; i += 2) {
        const batch = chips.slice(i, i + 2);
        await Promise.allSettled(
          batch.map(async (chip) => {
            const cacheKey = chip.toLowerCase().replace(/\s+/g, ' ').slice(0, 200);
            if (!cacheKey) return;
            const existing = aiSearchCache.get(cacheKey);
            if (existing && existing.expiresAt > Date.now()) return;
            const promptContext = buildPromptContextForQuery(site, chip);
            const resp = await ai.models.generateContent({
              model: 'gemini-3.1-flash-lite',
              contents: `Query: "${chip}"`,
              config: {
                systemInstruction: buildAiSystemInstruction(promptContext),
                thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
              },
            });
            const text = resp.text?.trim() ?? '';
            if (text) {
              aiSearchCache.set(cacheKey, {
                fullText: text,
                expiresAt: Date.now() + 20 * 60_000,
              });
            }
          }),
        );
      }
    } catch {
      // Non-fatal background warm-up
    }
  }

  // Pre-warm popular AI search chips shortly after boot without blocking initial requests
  setTimeout(() => {
    void prewarmPopularSearches();
  }, 1500);

  app.get('/api/site-content', async (req: Request, res: Response) => {
    triggerThrottledEmailSweep(req);
    try {
      const site = await getCachedSiteContent();
      res.json({ ok: true, content: site });
      return;
    } catch {
      // Fallback below
    }
    res.json({ ok: true, content: normalizeSiteContent(undefined) });
  });

  app.get('/api/availability-snapshot', async (req: Request, res: Response) => {
    triggerThrottledEmailSweep(req);
    try {
      const data = await getScheduleAndSlotsFromDb();
      res.json({ ok: true, schedule: data.schedule, bookedSlots: data.bookedSlots });
    } catch {
      res.status(503).json({ error: 'Availability temporarily unavailable.' });
    }
  });

  app.post('/api/site-content/save', async (req: Request, res: Response) => {
    try {
      const { password, content } = req.body || {};
      if (!isAuthorizedOwnerRequest(req, password)) {
        res.status(401).json({ error: 'Invalid owner password.' });
        return;
      }
      if (!content || typeof content !== 'object') {
        res.status(400).json({ error: 'Missing website content payload.' });
        return;
      }
      const normalized = normalizeSiteContent(content);
      await setDoc(doc(db, 'siteContent', 'config'), {
        ...normalized,
        updatedAt: serverTimestamp(),
      });
      latestEmailBranding = normalized.emailCustomization;
      cachedSiteKnowledge = {
        site: normalized,
        promptContext: buildPromptContextFromSite(normalized),
        expiresAt: Date.now() + 5 * 60_000,
      };
      aiSearchCache.clear();
      res.json({ ok: true, content: normalized });
    } catch (err) {
      console.error('Error saving site content:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not save website changes.',
      });
    }
  });

  app.post('/api/owner/email-customization/save', async (req: Request, res: Response) => {
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!isAuthorizedOwnerRequest(req, password)) {
        res.status(401).json({ error: 'Invalid owner password.' });
        return;
      }

      const rawCustom = req.body?.emailCustomization;
      const rawConfirmFields = req.body?.confirmationFields;
      if (!rawCustom || typeof rawCustom !== 'object') {
        res.status(400).json({ error: 'Missing emailCustomization payload.' });
        return;
      }

      const existingSnap = await getDoc(doc(db, 'siteContent', 'config'));
      const existingRaw = existingSnap.exists()
        ? (existingSnap.data() as Record<string, unknown>)
        : {};
      const existingMonzo =
        existingRaw.monzoPayment && typeof existingRaw.monzoPayment === 'object'
          ? (existingRaw.monzoPayment as Record<string, unknown>)
          : {};

      const updatedMonzo: Record<string, unknown> = { ...existingMonzo };
      if (rawConfirmFields && typeof rawConfirmFields === 'object') {
        const cf = rawConfirmFields as Record<string, unknown>;
        if (typeof cf.clientConfirmEmailSubject === 'string') {
          updatedMonzo.clientConfirmEmailSubject = cf.clientConfirmEmailSubject;
        }
        if (typeof cf.clientConfirmEmailNote === 'string') {
          updatedMonzo.clientConfirmEmailNote = cf.clientConfirmEmailNote;
        }
      }

      const normalized = normalizeSiteContent({
        ...existingRaw,
        monzoPayment: updatedMonzo,
        emailCustomization: rawCustom,
      });

      await setDoc(doc(db, 'siteContent', 'config'), {
        ...normalized,
        updatedAt: serverTimestamp(),
      });
      latestEmailBranding = normalized.emailCustomization;
      cachedSiteKnowledge = {
        site: normalized,
        promptContext: buildPromptContextFromSite(normalized),
        expiresAt: Date.now() + 5 * 60_000,
      };
      aiSearchCache.clear();
      res.json({
        ok: true,
        emailCustomization: normalized.emailCustomization,
        monzoPayment: normalized.monzoPayment,
        content: normalized,
      });
    } catch (err) {
      console.error('Error saving email customization:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not save email customization settings.',
      });
    }
  });

  app.post('/api/owner/bank-transfer/save', async (req: Request, res: Response) => {
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!isAuthorizedOwnerRequest(req, password)) {
        res.status(401).json({ error: 'Invalid owner password.' });
        return;
      }

      const clearAll = req.body?.clear === true;
      const rawName =
        typeof req.body?.bankAccountName === 'string' ? req.body.bankAccountName.trim().slice(0, 80) : '';
      const rawBankName =
        typeof req.body?.bankName === 'string' ? req.body.bankName.trim().slice(0, 80) : '';
      const rawSortCode =
        typeof req.body?.bankSortCode === 'string' ? req.body.bankSortCode.trim() : '';
      const rawAccountNum =
        typeof req.body?.bankAccountNumber === 'string' ? req.body.bankAccountNumber.trim() : '';
      const enableFallback =
        typeof req.body?.enableBankTransferFallback === 'boolean'
          ? req.body.enableBankTransferFallback
          : true;

      let bankAccountName = '';
      let bankSortCode = '';
      let bankAccountNumber = '';
      let bankName = '';

      if (!clearAll && (rawName || rawSortCode || rawAccountNum || rawBankName)) {
        bankAccountName = rawName;
        bankSortCode = normalizeSortCode(rawSortCode);
        bankAccountNumber = normalizeAccountNumber(rawAccountNum);
        bankName = rawBankName;

        if (!bankAccountName || bankAccountName.length < 2) {
          res.status(400).json({ error: 'Please enter the bank Account Name (at least 2 characters).' });
          return;
        }
        if (!bankSortCode) {
          res.status(400).json({ error: 'Please enter a valid 6-digit UK Sort Code (e.g. 04-00-04).' });
          return;
        }
        if (!bankAccountNumber) {
          res.status(400).json({ error: 'Please enter a valid 8-digit UK Account Number.' });
          return;
        }
      }

      const existingSnap = await getDoc(doc(db, 'siteContent', 'config'));
      const existingRaw = existingSnap.exists()
        ? (existingSnap.data() as Record<string, unknown>)
        : {};
      const existingMonzo =
        existingRaw.monzoPayment && typeof existingRaw.monzoPayment === 'object'
          ? (existingRaw.monzoPayment as Record<string, unknown>)
          : {};

      const normalized = normalizeSiteContent({
        ...existingRaw,
        monzoPayment: {
          ...existingMonzo,
          bankAccountName,
          bankSortCode,
          bankAccountNumber,
          bankName,
          enableBankTransferFallback: enableFallback,
          ...(bankAccountName ? { payeeDisplayName: bankAccountName } : {}),
        },
      });

      await setDoc(doc(db, 'siteContent', 'config'), {
        ...normalized,
        updatedAt: serverTimestamp(),
      });
      cachedSiteKnowledge = {
        site: normalized,
        promptContext: buildPromptContextFromSite(normalized),
        expiresAt: Date.now() + 5 * 60_000,
      };
      aiSearchCache.clear();
      res.json({
        ok: true,
        monzoPayment: normalized.monzoPayment,
        content: normalized,
      });
    } catch (err) {
      console.error('Error saving UK bank transfer details:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not save bank transfer details.',
      });
    }
  });

  app.post('/api/owner/monzo/save', async (req: Request, res: Response) => {
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!isAuthorizedOwnerRequest(req, password)) {
        res.status(401).json({ error: 'Invalid owner password.' });
        return;
      }
      const rawMonzoInput =
        typeof req.body?.monzoMeInput === 'string' ? req.body.monzoMeInput.trim() : '';
      const canonicalUrl = normalizeMonzoLinkInput(rawMonzoInput);
      if (rawMonzoInput && !canonicalUrl) {
        res.status(400).json({
          error:
            'Please paste a valid Monzo payment link (starting with https://pay.monzo.com/... or https://monzo.me/...) or leave blank to clear.',
        });
        return;
      }
      const rawPayee =
        typeof req.body?.payeeDisplayName === 'string'
          ? req.body.payeeDisplayName.trim().slice(0, 80)
          : undefined;

      const existingSnap = await getDoc(doc(db, 'siteContent', 'config'));
      const existingRaw = existingSnap.exists()
        ? (existingSnap.data() as Record<string, unknown>)
        : {};
      const existingMonzo =
        existingRaw.monzoPayment && typeof existingRaw.monzoPayment === 'object'
          ? (existingRaw.monzoPayment as Record<string, unknown>)
          : {};

      const normalized = normalizeSiteContent({
        ...existingRaw,
        monzoPayment: {
          ...existingMonzo,
          monzoMeInput: canonicalUrl,
          ...(rawPayee ? { payeeDisplayName: rawPayee } : {}),
        },
      });

      await setDoc(doc(db, 'siteContent', 'config'), {
        ...normalized,
        updatedAt: serverTimestamp(),
      });
      cachedSiteKnowledge = {
        site: normalized,
        promptContext: buildPromptContextFromSite(normalized),
        expiresAt: Date.now() + 5 * 60_000,
      };
      aiSearchCache.clear();
      res.json({
        ok: true,
        monzoMeInput: normalized.monzoPayment.monzoMeInput,
        monzoPayment: normalized.monzoPayment,
        content: normalized,
      });
    } catch (err) {
      console.error('Error saving legacy payment setting:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not save payment settings.',
      });
    }
  });

  app.post('/api/owner/bookings/confirm-payment', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    const bookingId = typeof req.body?.bookingId === 'string' ? req.body.bookingId.trim() : '';
    const requestedStatus = req.body?.paymentStatus;
    const resendEmail = req.body?.resendEmail === true;
    if (!/^[a-zA-Z0-9_-]{3,128}$/.test(bookingId)) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    if (
      requestedStatus !== 'paid' &&
      requestedStatus !== 'pending_owner_confirm' &&
      requestedStatus !== 'awaiting_payment'
    ) {
      res.status(400).json({ error: 'Invalid payment status.' });
      return;
    }

    activeConfirmBookings.add(bookingId);
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      const bookingSnap = await getDoc(bookingRef);
      if (!bookingSnap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }

      const data = bookingSnap.data() as Record<string, unknown>;
      const prevPaymentStatus = normalizePaymentStatus(data.paymentStatus);
      const methodLabel = formatPaymentMethodLabel(
        typeof data.paymentMethod === 'string' ? data.paymentMethod : 'monzo',
      );

      await updateDoc(bookingRef, {
        paymentStatus: requestedStatus,
        paymentConfirmedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (requestedStatus !== 'paid' && data.clientConfirmEmailSent === true) {
        await updateDoc(bookingRef, {
          clientConfirmEmailSent: false,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }

      const clientEmail = typeof data.email === 'string' ? data.email.trim() : '';
      let emailResult: EmailLogEntry | null = null;
      let scheduledDelayMinutes = 0;
      let clientEmailSkippedReason = '';

      if (
        requestedStatus === 'paid' &&
        (prevPaymentStatus !== 'paid' || resendEmail || data.clientConfirmEmailSent !== true)
      ) {
        const site = await loadLatestNormalizedSiteContent();
        const es = site.emailSchedule;

        const clientName = typeof data.name === 'string' && data.name.trim() ? data.name.trim() : 'there';
        const clientPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
        const dateStr = typeof data.date === 'string' ? data.date : '';
        const timeStr = typeof data.startTime === 'string' ? data.startTime : '';
        const houseStr = typeof data.houseNumber === 'string' ? data.houseNumber : '';
        const streetStr = typeof data.street === 'string' ? data.street : '';
        const carStr = typeof data.carMakeModel === 'string' ? data.carMakeModel : '';
        const serviceStr = typeof data.service === 'string' ? data.service : 'Car Interior Clean';
        const priceGBP = typeof data.priceGBP === 'number' ? data.priceGBP : 10;
        const payRef =
          typeof data.paymentReference === 'string' && data.paymentReference.trim()
            ? data.paymentReference.trim()
            : generatePaymentReference(bookingId);
        const loyalty = await resolveBookingLoyaltyDetails(bookingId, data, site);

        const shouldSendNow =
          clientEmail.includes('@') &&
          (resendEmail || (es.clientConfirmEnabled && es.clientConfirmDelayMinutes === 0));

        if (!clientEmail.includes('@')) {
          clientEmailSkippedReason = 'No client email on file';
        } else if (!resendEmail && !es.clientConfirmEnabled) {
          clientEmailSkippedReason = 'Disabled in Email Schedule';
        } else if (!resendEmail && es.clientConfirmDelayMinutes > 0) {
          scheduledDelayMinutes = es.clientConfirmDelayMinutes;
          clientEmailSkippedReason = `Scheduled to send in ${formatEmailDelayText(es.clientConfirmDelayMinutes)}`;
          scheduleNextEmailSweep(Math.min(20_000, es.clientConfirmDelayMinutes * 60_000));
        }

        if (shouldSendNow) {
          const confirmClaimKey = `${bookingId}:client_confirm`;
          inFlightEmailClaims.add(confirmClaimKey);
          try {
            const { subject: emailSubject, text: emailBody } = buildClientConfirmEmailContent(site, {
              clientName,
              clientEmail,
              clientPhone,
              dateStr,
              timeStr,
              houseStr,
              streetStr,
              carStr,
              serviceStr,
              priceGBP,
              payRef,
              methodLabel,
              loyalty,
            });

            emailResult = await sendEmailNotification(clientEmail, emailSubject, emailBody, {
              kind: 'client_confirm',
              allowEtherealPreview: true,
              baseUrl: getPublicAppBaseUrl(req),
              contactEmail: site.contact.email,
            });
            if (emailResult.status !== 'failed') {
              await updateDoc(bookingRef, {
                clientConfirmEmailSent: true,
                updatedAt: serverTimestamp(),
              }).catch(() => {});
            }
          } finally {
            inFlightEmailClaims.delete(confirmClaimKey);
          }
        }
      }

      res.json({
        ok: true,
        bookingId,
        paymentStatus: requestedStatus,
        clientEmail,
        emailResult,
        ownerEmailResult: null,
        scheduledDelayMinutes,
        clientEmailSkippedReason,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not update payment confirmation.',
      });
    } finally {
      activeConfirmBookings.delete(bookingId);
    }
  });

  app.post('/api/owner/bookings/delete', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }

    const mode =
      req.body?.mode === 'single' || req.body?.mode === 'cancelled' || req.body?.mode === 'all'
        ? req.body.mode
        : 'single';
    const bookingId =
      typeof req.body?.bookingId === 'string' ? req.body.bookingId.trim() : '';

    if (mode === 'single' && !/^[a-zA-Z0-9_-]{3,128}$/.test(bookingId)) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }

    try {
      const targetBookingIds: string[] = [];
      const confirmedBookingIds: string[] = [];
      const confirmedSlotIds: string[] = [];
      const targetSlotIds: string[] = [];

      if (mode === 'single') {
        const [bSnap, sSnap] = await Promise.all([
          getDoc(doc(db, 'bookings', bookingId)),
          getDoc(doc(db, 'bookedSlots', bookingId)),
        ]);
        if (bSnap.exists()) {
          targetBookingIds.push(bSnap.id);
          if (bSnap.data()?.status !== 'cancelled') {
            confirmedBookingIds.push(bSnap.id);
          }
        }
        if (sSnap.exists()) {
          targetSlotIds.push(sSnap.id);
          if (sSnap.data()?.status !== 'cancelled') {
            confirmedSlotIds.push(sSnap.id);
          }
        }
      } else {
        const statusValues = mode === 'cancelled' ? ['cancelled'] : ['confirmed', 'cancelled'];
        const [bSnap, sSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'bookings'),
              where('status', 'in', statusValues),
              limit(200),
            ),
          ),
          getDocs(
            query(
              collection(db, 'bookedSlots'),
              where('status', 'in', statusValues),
              limit(200),
            ),
          ),
        ]);
        bSnap.docs.forEach((d) => {
          targetBookingIds.push(d.id);
          if (d.data()?.status !== 'cancelled') {
            confirmedBookingIds.push(d.id);
          }
        });
        sSnap.docs.forEach((d) => {
          targetSlotIds.push(d.id);
          if (d.data()?.status !== 'cancelled') {
            confirmedSlotIds.push(d.id);
          }
        });
      }

      // Cancel any confirmed bookings/slots first so Firestore rules allow deletion
      const cancelOps: Array<{ col: 'bookings' | 'bookedSlots'; id: string }> = [
        ...confirmedBookingIds.map((id) => ({ col: 'bookings' as const, id })),
        ...confirmedSlotIds.map((id) => ({ col: 'bookedSlots' as const, id })),
      ];
      for (let i = 0; i < cancelOps.length; i += 400) {
        const batch = writeBatch(db);
        for (const op of cancelOps.slice(i, i + 400)) {
          batch.update(doc(db, op.col, op.id), {
            status: 'cancelled',
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }

      const deleteOps: Array<{ col: 'bookings' | 'bookedSlots'; id: string }> = [
        ...targetBookingIds.map((id) => ({ col: 'bookings' as const, id })),
        ...targetSlotIds.map((id) => ({ col: 'bookedSlots' as const, id })),
      ];
      for (let i = 0; i < deleteOps.length; i += 400) {
        const batch = writeBatch(db);
        for (const op of deleteOps.slice(i, i + 400)) {
          batch.delete(doc(db, op.col, op.id));
        }
        await batch.commit();
      }

      if (mode === 'all') {
        recentOwnerEmails.length = 0;
        savePersistedEmailLogs(recentOwnerEmails);
      }

      res.json({
        ok: true,
        mode,
        deletedBookingIds: targetBookingIds,
        deletedSlotIds: targetSlotIds,
        clearedEmails: mode === 'all',
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not delete booking records.',
      });
    }
  });

  app.post('/api/bookings/mark-payment-submitted', async (req: Request, res: Response) => {
    const id =
      typeof req.body?.id === 'string'
        ? req.body.id.trim()
        : typeof req.body?.bookingId === 'string'
        ? req.body.bookingId.trim()
        : '';
    const token =
      typeof req.body?.token === 'string'
        ? req.body.token.trim()
        : typeof req.body?.cancelToken === 'string'
        ? req.body.cancelToken.trim()
        : '';
    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : typeof req.body?.clientEmail === 'string'
        ? req.body.clientEmail.trim().toLowerCase()
        : '';
    const phone =
      typeof req.body?.phone === 'string'
        ? req.body.phone.trim()
        : typeof req.body?.clientPhone === 'string'
        ? req.body.clientPhone.trim()
        : '';
    const rawMethod = typeof req.body?.paymentMethod === 'string' ? req.body.paymentMethod.trim() : '';
    const paymentMethod =
      rawMethod === 'bank_transfer' || rawMethod === 'monzo'
        ? rawMethod
        : 'monzo';
    const ownerPassword =
      typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    const isOwnerBypass = isAuthorizedOwnerRequest(req, ownerPassword);

    if (!/^[a-zA-Z0-9_-]{3,128}$/.test(id)) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }

    try {
      const bookingRef = doc(db, 'bookings', id);
      const bookingSnap = await getDoc(bookingRef);
      if (!bookingSnap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      const data = bookingSnap.data() as Record<string, unknown>;

      const tokenOk =
        typeof data.cancelToken === 'string' && token.length > 0 && data.cancelToken === token;
      const dbEmail = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
      const dbPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
      const clientCredsOk =
        email.length > 0 &&
        phone.length > 0 &&
        dbEmail === email &&
        normalizePhoneForMatch(dbPhone) === normalizePhoneForMatch(phone);

      if (!isOwnerBypass && !tokenOk && !clientCredsOk) {
        res.status(403).json({ error: 'Could not verify booking ownership.' });
        return;
      }

      if (data.status === 'cancelled') {
        res.status(409).json({ error: 'This booking has already been cancelled.' });
        return;
      }

      const paymentReference =
        typeof data.paymentReference === 'string' && data.paymentReference.trim()
          ? data.paymentReference.trim()
          : generatePaymentReference(id);
      const currentPaymentStatus = normalizePaymentStatus(data.paymentStatus);

      if (currentPaymentStatus === 'paid') {
        res.json({
          ok: true,
          paymentStatus: 'paid',
          paymentMethod:
            typeof data.paymentMethod === 'string' && data.paymentMethod
              ? data.paymentMethod
              : paymentMethod,
          paymentReference,
          alreadyPaid: true,
        });
        return;
      }

      await updateDoc(bookingRef, {
        paymentStatus: 'pending_owner_confirm',
        paymentMethod,
        paymentSubmittedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const clientName = typeof data.name === 'string' ? data.name : 'Client';
      const dateStr = typeof data.date === 'string' ? data.date : '';
      const timeStr = typeof data.startTime === 'string' ? data.startTime : '';
      const houseStr = typeof data.houseNumber === 'string' ? data.houseNumber : '';
      const streetStr = typeof data.street === 'string' ? data.street : '';
      const carStr = typeof data.carMakeModel === 'string' ? data.carMakeModel : '';
      const serviceStr = typeof data.service === 'string' ? data.service : '';
      const priceGBP = typeof data.priceGBP === 'number' ? data.priceGBP : 10;
      const methodLabel = formatPaymentMethodLabel(paymentMethod);

      const site = await loadLatestNormalizedSiteContent();
      const loyalty = await resolveBookingLoyaltyDetails(id, data, site);

      void sendPushAlertToOwner({
        title: `Confirm Payment: ${clientName} (${formatGBPCompact(priceGBP)})`,
        body: `${methodLabel} · Ref ${paymentReference} · ${dateStr} at ${timeStr} · Open Owner Log In`,
        tag: `payment-confirm-${id}`,
        url: '/#owner-login',
      }).catch(() => {});

      const emailSubject = `💳 ACTION NEEDED: Confirm Payment (${formatGBPCompact(priceGBP)} · ${methodLabel}) — ${clientName}`;
      const emailBody = [
        `Hi Bailey! ${clientName} marked their ${formatGBP(priceGBP)} payment as sent via ${methodLabel} and is waiting for your confirmation.`,
        ``,
        `Incoming Payment Summary:`,
        `• Payment Method: ${methodLabel}`,
        `• Amount Expected: ${formatGBP(priceGBP)}`,
        `• Service Price For Client: ${loyalty.ownerPriceLine}`,
        `• Client Loyalty Tier: ${loyalty.ownerTierLine}`,
        `• Client Savings: ${loyalty.ownerSavingsLine}`,
        `• Payment Reference: ${paymentReference}`,
        `• Client: ${clientName} (${dbPhone})`,
        `• Slot (held as pending confirm): ${dateStr} at ${timeStr}`,
        `• Address: ${houseStr} ${streetStr}`,
        `• Vehicle: ${carStr}`,
        `• Package: ${serviceStr}`,
        ``,
        `Next step: Open Owner Log In on your website and click "Confirm Paid & Email Client" once you verify the payment. Until you click that button, their appointment is NOT officially confirmed.`,
      ].join('\n');

      await sendOwnerEmailNotification(emailSubject, emailBody, { kind: 'payment' });

      res.json({
        ok: true,
        paymentStatus: 'pending_owner_confirm',
        paymentMethod,
        paymentReference,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not notify Bailey of your payment.',
      });
    }
  });

  app.post('/api/bookings/notify-booked', async (req: Request, res: Response) => {
    try {
      const { bookingId, cancelToken } = req.body || {};

      const cleanBookingId = typeof bookingId === 'string' ? bookingId.trim() : '';
      const cleanToken = typeof cancelToken === 'string' ? cancelToken.trim() : '';

      if (!/^[a-zA-Z0-9_-]{3,128}$/.test(cleanBookingId) || cleanToken.length < 6) {
        res.status(400).json({ error: 'Valid bookingId and cancelToken are required.' });
        return;
      }

      const bookingSnap = await getDoc(doc(db, 'bookings', cleanBookingId));
      if (!bookingSnap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }

      const verifiedData = bookingSnap.data() as Record<string, unknown>;
      if (
        verifiedData.status !== 'confirmed' ||
        typeof verifiedData.cancelToken !== 'string' ||
        verifiedData.cancelToken !== cleanToken
      ) {
        res.status(403).json({ error: 'Could not verify booking notification token.' });
        return;
      }

      const safeName =
        typeof verifiedData.name === 'string' && verifiedData.name.trim()
          ? verifiedData.name.trim()
          : 'Client';
      const safeDate = typeof verifiedData.date === 'string' ? verifiedData.date : '';
      const safeStartTime = typeof verifiedData.startTime === 'string' ? verifiedData.startTime : '';
      const safeHouse = typeof verifiedData.houseNumber === 'string' ? verifiedData.houseNumber : '';
      const safeStreet = typeof verifiedData.street === 'string' ? verifiedData.street : '';
      const safeCar = typeof verifiedData.carMakeModel === 'string' ? verifiedData.carMakeModel : '';
      const safeService =
        typeof verifiedData.service === 'string' && verifiedData.service.trim()
          ? verifiedData.service.trim()
          : 'Car Interior Clean';
      const safePriceGBP =
        typeof verifiedData.priceGBP === 'number' && Number.isFinite(verifiedData.priceGBP)
          ? verifiedData.priceGBP
          : 10;
      const safePayRef =
        typeof verifiedData.paymentReference === 'string' && verifiedData.paymentReference.trim()
          ? verifiedData.paymentReference.trim()
          : generatePaymentReference(cleanBookingId);

      let clientEmailResult: EmailLogEntry | null = null;
      let clientEmailStatusNote = 'Skipped (no client email)';
      const verifiedClientEmail =
        typeof verifiedData.email === 'string' ? verifiedData.email.trim() : '';
      const site = await loadLatestNormalizedSiteContent();
      const es = site.emailSchedule;
      const loyalty = await resolveBookingLoyaltyDetails(cleanBookingId, verifiedData, site);

      if (verifiedData && verifiedClientEmail.includes('@')) {
        const claimKey = `${cleanBookingId}:client_booked`;
        if (verifiedData.clientBookedEmailSent === true) {
          clientEmailStatusNote = `ALREADY SENT to ${verifiedClientEmail}`;
        } else if (inFlightEmailClaims.has(claimKey)) {
          clientEmailStatusNote = `IN PROGRESS to ${verifiedClientEmail}`;
        } else if (!es.clientBookedEnabled) {
          clientEmailStatusNote = 'Skipped (disabled in Email Schedule)';
        } else if (es.clientBookedDelayMinutes > 0) {
          clientEmailStatusNote = `Scheduled for ${formatEmailDelayText(es.clientBookedDelayMinutes)} after booking`;
          scheduleNextEmailSweep(Math.min(20_000, es.clientBookedDelayMinutes * 60_000));
        } else {
          inFlightEmailClaims.add(claimKey);
          try {
            const { subject: clientSubject, text: clientText } = buildClientBookedEmailContent(site, {
              clientName: safeName,
              dateStr: safeDate,
              timeStr: safeStartTime,
              houseStr: safeHouse,
              streetStr: safeStreet,
              carStr: safeCar,
              serviceStr: safeService,
              priceGBP: safePriceGBP,
              payRef: safePayRef,
              loyalty,
            });

            clientEmailResult = await sendEmailNotification(verifiedClientEmail, clientSubject, clientText, {
              kind: 'client_booked',
              allowEtherealPreview: true,
              baseUrl: getPublicAppBaseUrl(req),
              contactEmail: site.contact.email,
            });
            clientEmailStatusNote = `${clientEmailResult.status.toUpperCase()} to ${verifiedClientEmail}`;
            if (clientEmailResult.status !== 'failed') {
              await updateDoc(doc(db, 'bookings', cleanBookingId), {
                clientBookedEmailSent: true,
                updatedAt: serverTimestamp(),
              }).catch(() => {});
            }
          } finally {
            inFlightEmailClaims.delete(claimKey);
          }
        }
        // Ensure upcoming reminders/payment follow-up wake promptly
        scheduleNextEmailSweep(15_000);
      }

      const refLine = safePayRef ? ` · Ref: ${safePayRef}` : '';
      const subject = `🚗 New Provisional Booking (Pending Payment ${formatGBPCompact(safePriceGBP)}): ${safeName} (${safeDate} at ${safeStartTime})`;
      const text = [
        `Hi Bailey! A new car clean slot has been held provisionally while awaiting payment:`,
        `• Name: ${safeName}`,
        `• When: ${safeDate} at ${safeStartTime}`,
        `• Address: ${safeHouse} ${safeStreet}`,
        `• Car: ${safeCar}`,
        `• Service: ${safeService} (${formatGBP(safePriceGBP)}${refLine})`,
        `• Client Loyalty Tier: ${loyalty.ownerTierLine}`,
        `• Client Savings: ${loyalty.ownerSavingsLine}`,
        `• Service Price For Client: ${loyalty.ownerPriceLine}`,
        `• Client Payment Link Email: ${clientEmailStatusNote}`,
        `• Payment status: NOT officially confirmed yet — the client was clearly told their appointment won't go ahead until payment is completed and you click Confirm Paid in Owner Log In.`,
        ``,
        `Instant phone & browser push alerts were also sent to your devices.`,
      ].join('\n');
      const result = await sendOwnerEmailNotification(subject, text, { kind: 'booked' });
      res.json({ ok: true, result, clientEmailResult, clientEmailStatusNote });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Could not send email notification.' });
    }
  });

  app.post('/api/bookings/notify-cancelled', async (req: Request, res: Response) => {
    try {
      const {
        bookingId,
        name,
        email,
        phone,
        date,
        startTime,
        houseNumber,
        streetName,
        carMakeModel,
        service,
        durationMinutes,
        paymentStatus,
        paymentReference,
        paymentMethod,
        priceGBP,
      } = req.body || {};
      const cleanBookingId = typeof bookingId === 'string' ? bookingId.trim() : '';
      let bookingData: Record<string, unknown> = {
        name,
        email,
        phone,
        date,
        startTime,
        houseNumber,
        street: streetName,
        carMakeModel,
        service,
        durationMinutes,
        priceGBP,
      };
      if (cleanBookingId && /^[a-zA-Z0-9_-]{3,128}$/.test(cleanBookingId)) {
        try {
          const snap = await getDoc(doc(db, 'bookings', cleanBookingId));
          if (snap.exists()) {
            bookingData = { ...(snap.data() as Record<string, unknown>), ...bookingData };
          }
        } catch {
          // Use payload fields if Firestore fetch fails
        }
      }

      const site = await loadLatestNormalizedSiteContent();
      const loyalty = await resolveBookingLoyaltyDetails(
        cleanBookingId || 'cancelled-notify',
        bookingData,
        site,
      );
      const safePrice =
        typeof bookingData.priceGBP === 'number' && Number.isFinite(bookingData.priceGBP)
          ? bookingData.priceGBP
          : loyalty.clientPriceGBP;
      const normPay = normalizePaymentStatus(paymentStatus ?? bookingData.paymentStatus);
      const methodLabel = formatPaymentMethodLabel(
        typeof paymentMethod === 'string' ? paymentMethod : undefined,
      );
      const paySummary =
        normPay === 'paid'
          ? `Paid (${formatGBP(safePrice)} · ${methodLabel}${paymentReference ? ` · Ref: ${paymentReference}` : ''}) — strictly non-refundable per policy`
          : normPay === 'pending_owner_confirm'
          ? `Client submitted payment (unconfirmed${paymentReference ? ` · Ref: ${paymentReference}` : ''}) — non-refundable once sent`
          : 'Awaiting in-app payment';
      const subject = `❌ Booking Cancelled: ${name || 'Client'} (${date} at ${startTime})`;
      const text = [
        `Hi Bailey, a booking was just cancelled:`,
        `• Name: ${name}`,
        `• Slot: ${date} at ${startTime || ''}`,
        `• Address: ${houseNumber} ${streetName}`,
        `• Car: ${carMakeModel}`,
        `• Client Loyalty Tier: ${loyalty.ownerTierLine}`,
        `• Client Savings: ${loyalty.ownerSavingsLine}`,
        `• Service Price For Client: ${loyalty.ownerPriceLine}`,
        `• Payment: ${paySummary}`,
        ``,
        `That time slot is now free again on your calendar.`,
      ].join('\n');
      const result = await sendOwnerEmailNotification(subject, text, { kind: 'cancelled' });
      res.json({ ok: true, result });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Could not send email notification.' });
    }
  });

  app.get('/api/client/bookings', async (req: Request, res: Response) => {
    const email = typeof req.query.email === 'string' ? req.query.email.trim() : '';
    const phone = typeof req.query.phone === 'string' ? req.query.phone.trim() : '';
    if (!email || !phone) {
      res.status(400).json({ error: 'Please provide both your booking email and phone number.' });
      return;
    }
    try {
      const payload = await lookupClientBookingsByEmailPhone(email, phone);
      res.json(payload);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Could not lookup client bookings.' });
    }
  });

  app.post('/api/client/login', async (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    if (!email || !phone) {
      res.status(400).json({ error: 'Please enter both the email address and phone number from your booking.' });
      return;
    }
    try {
      const payload = await lookupClientBookingsByEmailPhone(email, phone);
      if (payload.bookings.length === 0) {
        res.status(404).json({
          error: 'No bookings found matching that email address and phone number. Double-check spelling and digits used when booking.',
        });
        return;
      }
      const clientName = payload.bookings.find((b) => b.name)?.name || '';
      res.json({ ...payload, clientName });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Could not sign in right now.' });
    }
  });

  app.post('/api/client/loyalty-summary', async (req: Request, res: Response) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const normPhone = normalizePhoneForMatch(rawPhone);
    if (!rawEmail || !rawEmail.includes('@') || rawEmail.length > 100) {
      res.status(400).json({ error: 'Please enter a valid booking email address.' });
      return;
    }
    if (!normPhone || normPhone.length < 7) {
      res.status(400).json({
        error: 'Please enter the phone number from your booking so we can verify your account.',
      });
      return;
    }

    try {
      const bookingsSnap = await getDocs(
        query(
          collection(db, 'bookings'),
          where('status', 'in', ['confirmed', 'cancelled']),
          limit(500),
        ),
      );
      const nowMs = Date.now();
      let clientName = '';
      let hasAnyMatchingBooking = false;

      const completedCleans = bookingsSnap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          const dbEmail = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
          const dbPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
          if (dbEmail !== rawEmail || normalizePhoneForMatch(dbPhone) !== normPhone) {
            return null;
          }

          hasAnyMatchingBooking = true;
          if (!clientName && typeof data.name === 'string' && data.name.trim()) {
            clientName = data.name.trim();
          }

          const status = typeof data.status === 'string' ? data.status : '';
          if (status !== 'confirmed' && status !== 'completed') return null;

          const date = typeof data.date === 'string' ? data.date : '';
          const startTime = typeof data.startTime === 'string' ? data.startTime : '09:00';
          const durationMinutes =
            typeof data.durationMinutes === 'number' && Number.isFinite(data.durationMinutes)
              ? data.durationMinutes
              : 120;
          const endMs = date
            ? parseLondonDateTimeMs(date, startTime) + durationMinutes * 60_000
            : Number.MAX_SAFE_INTEGER;
          const explicitlyCompleted = data.isCompleted === true || data.status === 'completed';
          const pastAppointment = Number.isFinite(endMs) && endMs <= nowMs;

          if (!explicitlyCompleted && !pastAppointment) return null;

          return {
            id: d.id,
            date,
            startTime,
            service:
              typeof data.service === 'string' && data.service.trim()
                ? data.service.trim()
                : `${durationMinutes} Minute Service`,
            durationMinutes,
            priceGBP:
              typeof data.priceGBP === 'number' && Number.isFinite(data.priceGBP)
                ? data.priceGBP
                : durationMinutes >= 150
                  ? 15
                  : 10,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));

      if (!hasAnyMatchingBooking) {
        res.status(404).json({
          error: 'No bookings found matching that email and phone number. Check your spelling or click "I haven\'t booked yet".',
        });
        return;
      }

      res.json({
        ok: true,
        email: rawEmail,
        clientName,
        completedCleans,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not check loyalty history right now.',
      });
    }
  });

  function formatLeaderboardName(rawName: string): string {
    const cleaned = rawName.trim().replace(/\s+/g, ' ');
    if (!cleaned) return 'Neighbour';
    const parts = cleaned.split(' ');
    const first = parts[0];
    const capFirst = first.charAt(0).toUpperCase() + first.slice(1);
    if (parts.length === 1) return capFirst;
    const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
    return lastInitial ? `${capFirst} ${lastInitial}.` : capFirst;
  }

  function getLeaderboardBadgeLabel(tier: number): string {
    if (tier >= 46) return 'Master Legend';
    if (tier >= 31) return 'Titanium Elite';
    if (tier >= 16) return 'Gold Master';
    if (tier >= 6) return 'Silver Pro';
    return 'Bronze Starter';
  }

  async function handleLoyaltyLeaderboard(req: Request, res: Response) {
    const reqEmail =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const reqPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const normReqPhone = reqPhone ? normalizePhoneForMatch(reqPhone) : '';
    const hasIdentity = Boolean(reqEmail && reqEmail.includes('@') && normReqPhone.length >= 7);

    try {
      const bookingsSnap = await getDocs(
        query(
          collection(db, 'bookings'),
          where('status', 'in', ['confirmed', 'cancelled']),
          limit(500),
        ),
      );
      const nowMs = Date.now();

      interface AggregatedClient {
        key: string;
        displayName: string;
        street: string;
        completedCleans: number;
        latestVisit: string;
        isCurrentUser: boolean;
      }

      const byClient = new Map<string, AggregatedClient>();

      for (const d of bookingsSnap.docs) {
        const data = d.data() as Record<string, unknown>;
        const status = typeof data.status === 'string' ? data.status : '';
        if (status !== 'confirmed' && status !== 'completed') continue;

        const date = typeof data.date === 'string' ? data.date : '';
        const startTime = typeof data.startTime === 'string' ? data.startTime : '09:00';
        const durationMinutes =
          typeof data.durationMinutes === 'number' && Number.isFinite(data.durationMinutes)
            ? data.durationMinutes
            : 120;
        const endMs = date
          ? parseLondonDateTimeMs(date, startTime) + durationMinutes * 60_000
          : Number.MAX_SAFE_INTEGER;
        const explicitlyCompleted = data.isCompleted === true || data.status === 'completed';
        const pastAppointment = Number.isFinite(endMs) && endMs <= nowMs;
        if (!explicitlyCompleted && !pastAppointment) continue;

        const dbEmail = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
        const dbPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
        const normDbPhone = normalizePhoneForMatch(dbPhone);
        const clientKey = `${dbEmail || d.id}__${normDbPhone}`;
        const rawName = typeof data.name === 'string' ? data.name : '';
        const street = typeof data.street === 'string' ? data.street.trim() : '';
        const visitKey = `${date} ${startTime}`;
        const matchesUser =
          hasIdentity && dbEmail === reqEmail && normDbPhone === normReqPhone;

        const existing = byClient.get(clientKey);
        if (existing) {
          existing.completedCleans += 1;
          if (visitKey > existing.latestVisit) {
            existing.latestVisit = visitKey;
            if (rawName.trim()) existing.displayName = formatLeaderboardName(rawName);
            if (street) existing.street = street;
          }
          if (matchesUser) existing.isCurrentUser = true;
        } else {
          byClient.set(clientKey, {
            key: clientKey,
            displayName: formatLeaderboardName(rawName),
            street: street || 'Urpeth Grange',
            completedCleans: 1,
            latestVisit: visitKey,
            isCurrentUser: matchesUser,
          });
        }
      }

      const ranked = Array.from(byClient.values())
        .sort((a, b) => {
          if (b.completedCleans !== a.completedCleans) {
            return b.completedCleans - a.completedCleans;
          }
          if (b.latestVisit !== a.latestVisit) {
            return b.latestVisit.localeCompare(a.latestVisit);
          }
          return a.displayName.localeCompare(b.displayName);
        })
        .map((entry, idx) => {
          const tier = Math.min(50, Math.max(1, entry.completedCleans + 1));
          const discountGBP = getDiscountForTier(tier);
          return {
            rank: idx + 1,
            displayName: entry.displayName,
            street: entry.street,
            completedCleans: entry.completedCleans,
            tier,
            badgeTierLabel: getLeaderboardBadgeLabel(tier),
            discountGBP,
            isCurrentUser: entry.isCurrentUser,
          };
        });

      const currentUserEntry = ranked.find((r) => r.isCurrentUser) ?? null;

      res.json({
        ok: true,
        totalRankedClients: ranked.length,
        leaderboard: ranked.slice(0, 10),
        currentUserEntry,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not load loyalty leaderboard right now.',
      });
    }
  }

  app.get('/api/loyalty/leaderboard', (req, res) => {
    void handleLoyaltyLeaderboard(req, res);
  });

  app.post('/api/loyalty/leaderboard', (req, res) => {
    void handleLoyaltyLeaderboard(req, res);
  });

  app.get('/api/owner/auth-status', (_req: Request, res: Response) => {
    const envPw = Boolean(process.env.OWNER_PASSWORD?.trim());
    const claimed = Boolean(readClaimedOwnerAuth());
    res.json({
      ok: true,
      configured: envPw || claimed,
      source: envPw ? 'env' : claimed ? 'claimed' : 'unconfigured',
    });
  });

  app.post('/api/owner/setup', (req: Request, res: Response) => {
    if (isOwnerConfigured()) {
      res.status(409).json({ error: 'Owner password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    const saved = writeClaimedOwnerAuth(password);
    if (!saved) {
      res.status(409).json({ error: 'Owner password was already claimed.' });
      return;
    }
    res.json({ ok: true, ownerToken: signOwnerToken() });
  });

  app.post('/api/owner/verify-bypass', (req: Request, res: Response) => {
    const ownerPassword =
      typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    if (!isAuthorizedOwnerRequest(req, ownerPassword)) {
      res.status(401).json({ error: 'Incorrect owner password. Please try again.' });
      return;
    }
    res.json({ ok: true, ownerToken: signOwnerToken() });
  });

  app.post('/api/client/owner-bypass', async (req: Request, res: Response) => {
    const ownerPassword =
      typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    if (!isAuthorizedOwnerRequest(req, ownerPassword)) {
      res.status(401).json({ error: 'Incorrect owner password.' });
      return;
    }
    try {
      const bookingsSnap = await getDocs(
        query(
          collection(db, 'bookings'),
          where('status', 'in', ['confirmed', 'cancelled']),
          limit(500),
        ),
      );
      const bookings = bookingsSnap.docs
        .map((d) => mapClientBookingDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === 'confirmed' ? -1 : 1;
          return `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);
        });

      const { schedule, bookedSlots } = await getScheduleAndSlotsFromDb();
      res.json({ ownerBypass: true, ownerToken: signOwnerToken(), bookings, schedule, bookedSlots });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not load all client accounts.',
      });
    }
  });

  app.post('/api/client/bookings/update-details', async (req: Request, res: Response) => {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const ownerPassword =
      typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    const isOwnerBypass = isAuthorizedOwnerRequest(req, ownerPassword);
    const carMakeModel = typeof req.body?.carMakeModel === 'string' ? req.body.carMakeModel.trim().slice(0, 80) : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 500) : '';

    if (!id || (!isOwnerBypass && (!email || !phone))) {
      res.status(400).json({ error: 'Missing booking authentication details.' });
      return;
    }
    if (carMakeModel.length < 2) {
      res.status(400).json({ error: 'Please enter your car make & model (at least 2 characters).' });
      return;
    }

    try {
      const bookingRef = doc(db, 'bookings', id);
      const bookingSnap = await getDoc(bookingRef);
      if (!bookingSnap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      const data = bookingSnap.data() as Record<string, unknown>;
      if (!isOwnerBypass) {
        const dbEmail = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
        const dbPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
        if (dbEmail !== email || normalizePhoneForMatch(dbPhone) !== normalizePhoneForMatch(phone)) {
          res.status(403).json({ error: 'Could not verify booking ownership.' });
          return;
        }
      }

      await updateDoc(bookingRef, {
        carMakeModel,
        notes,
        updatedAt: serverTimestamp(),
      });

      res.json({ ok: true, carMakeModel, notes });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not update booking details.',
      });
    }
  });

  app.post('/api/client/reviews', async (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const ownerPassword =
      typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    const targetEmail =
      typeof req.body?.targetEmail === 'string' ? req.body.targetEmail.trim() : '';
    const targetPhone =
      typeof req.body?.targetPhone === 'string' ? req.body.targetPhone.trim() : '';
    const isOwnerBypass = isAuthorizedOwnerRequest(req, ownerPassword);

    if (!isOwnerBypass && (!email || !phone)) {
      res.status(400).json({ error: 'Missing client authentication details.' });
      return;
    }

    try {
      const reviewsSnap = await getDocs(
        query(
          collection(db, 'reviews'),
          where('rating', '>=', 1),
          where('rating', '<=', 5),
          limit(100),
        ),
      );

      if (isOwnerBypass) {
        if (targetEmail && targetPhone) {
          const payload = await lookupClientBookingsByEmailPhone(targetEmail, targetPhone);
          const ownerHash = computeClientReviewOwnerHash(targetEmail, targetPhone);
          const matched = reviewsSnap.docs
            .filter((d) =>
              doesReviewMatchClient(d.data() as Record<string, unknown>, ownerHash, payload.bookings),
            )
            .map((d) => mapClientReviewDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => b.createdAtMs - a.createdAtMs);
          res.json({ ok: true, reviews: matched });
          return;
        }
        const allReviews = reviewsSnap.docs
          .map((d) => mapClientReviewDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        res.json({ ok: true, reviews: allReviews });
        return;
      }

      const payload = await lookupClientBookingsByEmailPhone(email, phone);
      if (payload.bookings.length === 0) {
        res.status(403).json({ error: 'Could not verify client booking account.' });
        return;
      }
      const ownerHash = computeClientReviewOwnerHash(email, phone);
      const matched = reviewsSnap.docs
        .filter((d) =>
          doesReviewMatchClient(d.data() as Record<string, unknown>, ownerHash, payload.bookings),
        )
        .map((d) => mapClientReviewDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      res.json({ ok: true, reviews: matched });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not load your reviews right now.',
      });
    }
  });

  app.post('/api/client/reviews/update', async (req: Request, res: Response) => {
    const reviewId = typeof req.body?.reviewId === 'string' ? req.body.reviewId.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const ownerPassword =
      typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    const isOwnerBypass = isAuthorizedOwnerRequest(req, ownerPassword);

    const rawRating = Number(req.body?.rating);
    const rating = Number.isFinite(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating))) : 0;
    const service =
      typeof req.body?.service === 'string' ? req.body.service.trim().slice(0, 80) : '';
    const comment =
      typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 500) : '';
    const allowComments =
      typeof req.body?.allowComments === 'boolean' ? req.body.allowComments : true;

    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(reviewId)) {
      res.status(400).json({ error: 'Invalid review ID.' });
      return;
    }
    if (!isOwnerBypass && (!email || !phone)) {
      res.status(400).json({ error: 'Missing client authentication details.' });
      return;
    }
    if (rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
      return;
    }
    if (service.length < 2) {
      res.status(400).json({ error: 'Please select which cleaning service you booked.' });
      return;
    }
    if (comment.length < 5) {
      res.status(400).json({ error: 'Please enter a review of at least 5 characters.' });
      return;
    }
    if (containsInappropriateContent(comment)) {
      res.status(400).json({ error: 'Please keep your review respectful and appropriate.' });
      return;
    }

    try {
      const reviewRef = doc(db, 'reviews', reviewId);
      const reviewSnap = await getDoc(reviewRef);
      if (!reviewSnap.exists()) {
        res.status(404).json({ error: 'Review not found.' });
        return;
      }
      const existingData = reviewSnap.data() as Record<string, unknown>;

      if (!isOwnerBypass) {
        const payload = await lookupClientBookingsByEmailPhone(email, phone);
        if (payload.bookings.length === 0) {
          res.status(403).json({ error: 'Could not verify client booking account.' });
          return;
        }
        const ownerHash = computeClientReviewOwnerHash(email, phone);
        if (!doesReviewMatchClient(existingData, ownerHash, payload.bookings)) {
          res.status(403).json({ error: 'You can only edit your own reviews.' });
          return;
        }
      }

      await updateDoc(reviewRef, {
        rating,
        service,
        comment,
        allowComments,
      });

      res.json({
        ok: true,
        review: mapClientReviewDoc(reviewId, {
          ...existingData,
          rating,
          service,
          comment,
          allowComments,
        }),
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not update your review.',
      });
    }
  });

  app.post('/api/client/reviews/delete', async (req: Request, res: Response) => {
    const reviewId = typeof req.body?.reviewId === 'string' ? req.body.reviewId.trim() : '';
    const deleteAll = req.body?.deleteAll === true;
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const ownerPassword =
      typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    const targetEmail =
      typeof req.body?.targetEmail === 'string' ? req.body.targetEmail.trim() : '';
    const targetPhone =
      typeof req.body?.targetPhone === 'string' ? req.body.targetPhone.trim() : '';
    const isOwnerBypass = isAuthorizedOwnerRequest(req, ownerPassword);

    if (!isOwnerBypass && (!email || !phone)) {
      res.status(400).json({ error: 'Missing client authentication details.' });
      return;
    }

    try {
      if (deleteAll) {
        if (isOwnerBypass && (!targetEmail || !targetPhone)) {
          res.status(400).json({
            error: 'Select a specific client account before deleting all reviews for that client.',
          });
          return;
        }

        const authEmail = isOwnerBypass ? targetEmail : email;
        const authPhone = isOwnerBypass ? targetPhone : phone;
        const payload = await lookupClientBookingsByEmailPhone(authEmail, authPhone);
        if (payload.bookings.length === 0) {
          res.status(403).json({ error: 'Could not verify client booking account.' });
          return;
        }
        const ownerHash = computeClientReviewOwnerHash(authEmail, authPhone);
        const reviewsSnap = await getDocs(
          query(
            collection(db, 'reviews'),
            where('rating', '>=', 1),
            where('rating', '<=', 5),
            limit(100),
          ),
        );
        const targetIds = reviewsSnap.docs
          .filter((d) =>
            doesReviewMatchClient(d.data() as Record<string, unknown>, ownerHash, payload.bookings),
          )
          .map((d) => d.id);

        for (const id of targetIds) {
          await deleteReviewAndComments(id);
        }

        res.json({ ok: true, deletedIds: targetIds });
        return;
      }

      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(reviewId)) {
        res.status(400).json({ error: 'Invalid review ID.' });
        return;
      }

      const reviewRef = doc(db, 'reviews', reviewId);
      const reviewSnap = await getDoc(reviewRef);
      if (!reviewSnap.exists()) {
        res.status(404).json({ error: 'Review not found.' });
        return;
      }
      const existingData = reviewSnap.data() as Record<string, unknown>;

      if (!isOwnerBypass) {
        const payload = await lookupClientBookingsByEmailPhone(email, phone);
        if (payload.bookings.length === 0) {
          res.status(403).json({ error: 'Could not verify client booking account.' });
          return;
        }
        const ownerHash = computeClientReviewOwnerHash(email, phone);
        if (!doesReviewMatchClient(existingData, ownerHash, payload.bookings)) {
          res.status(403).json({ error: 'You can only delete your own reviews.' });
          return;
        }
      }

      await deleteReviewAndComments(reviewId);
      res.json({ ok: true, deletedIds: [reviewId] });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not delete your review.',
      });
    }
  });

  app.post('/api/availability/save', async (req: Request, res: Response) => {
    try {
      const { password, schedule } = req.body || {};
      if (!isAuthorizedOwnerRequest(req, password)) {
        res.status(401).json({ error: 'Invalid owner password.' });
        return;
      }
      if (!schedule || typeof schedule !== 'object') {
        res.status(400).json({ error: 'Missing schedule data.' });
        return;
      }
      const normalized = normalizeAvailabilitySchedule(schedule);
      const enabledWeekdays =
        normalized.availabilityMode === 'specific_dates'
          ? []
          : normalized.enabledWeekdays.slice(0, 7);

      await setDoc(doc(db, 'availability', 'schedule'), {
        enabledWeekdays,
        startHour: normalized.startHour,
        endHour: normalized.endHour,
        blockedDates: normalized.blockedDates.slice(0, 120),
        extraDates: normalized.extraDates.slice(0, 60),
        dateOverrides: normalized.dateOverrides,
        holidayNotice: normalized.holidayNotice.trim().slice(0, 200),
        bookingGapMinutes: normalized.bookingGapMinutes,
        minNoticeHours: normalized.minNoticeHours,
        updatedAt: serverTimestamp(),
      });
      res.json({ ok: true, schedule: { ...normalized, enabledWeekdays } });
    } catch (err) {
      console.error('Error saving availability schedule:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not save availability.',
      });
    }
  });

  app.get('/api/bookings/lookup', async (req: Request, res: Response) => {
    const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    if (!id || !token) {
      res.status(400).json({ error: 'Missing booking ID or token.' });
      return;
    }
    try {
      const bookingSnap = await getDoc(doc(db, 'bookings', id));
      if (!bookingSnap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      const data = bookingSnap.data() as Record<string, unknown>;
      if (typeof data.cancelToken !== 'string' || data.cancelToken !== token) {
        res.status(403).json({ error: 'Invalid or expired booking link.' });
        return;
      }
      const { schedule, bookedSlots } = await getScheduleAndSlotsFromDb();
      res.json({
        booking: {
          id: bookingSnap.id,
          name: typeof data.name === 'string' ? data.name : '',
          houseNumber: typeof data.houseNumber === 'string' ? data.houseNumber : '',
          street: typeof data.street === 'string' ? data.street : '',
          carMakeModel: typeof data.carMakeModel === 'string' ? data.carMakeModel : '',
          service: typeof data.service === 'string' ? data.service : '',
          durationMinutes: typeof data.durationMinutes === 'number' ? data.durationMinutes : 120,
          priceGBP: typeof data.priceGBP === 'number' ? data.priceGBP : 5,
          date: typeof data.date === 'string' ? data.date : '',
          startTime: typeof data.startTime === 'string' ? data.startTime : '',
          status: data.status === 'cancelled' ? 'cancelled' : 'confirmed',
          paymentMethod:
            typeof data.paymentMethod === 'string' && data.paymentMethod
              ? data.paymentMethod
              : 'monzo',
          paymentStatus: normalizePaymentStatus(data.paymentStatus),
          paymentReference:
            typeof data.paymentReference === 'string' && data.paymentReference.trim()
              ? data.paymentReference.trim()
              : generatePaymentReference(bookingSnap.id),
        },
        schedule,
        bookedSlots,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not load booking.',
      });
    }
  });

  app.post('/api/bookings/cancel', async (req: Request, res: Response) => {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    if (!id || !token) {
      res.status(400).json({ error: 'Missing booking ID or token.' });
      return;
    }
    try {
      const bookingRef = doc(db, 'bookings', id);
      const bookingSnap = await getDoc(bookingRef);
      if (!bookingSnap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      const data = bookingSnap.data() as Record<string, unknown>;
      if (typeof data.cancelToken !== 'string' || data.cancelToken !== token) {
        res.status(403).json({ error: 'Invalid cancellation link.' });
        return;
      }
      if (data.status === 'cancelled') {
        res.json({ ok: true, alreadyCancelled: true });
        return;
      }

      const batch = writeBatch(db);
      batch.update(bookingRef, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'bookedSlots', id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      const clientName = typeof data.name === 'string' ? data.name : 'Client';
      const dateStr = typeof data.date === 'string' ? data.date : '';
      const timeStr = typeof data.startTime === 'string' ? data.startTime : '';
      const houseStr = typeof data.houseNumber === 'string' ? data.houseNumber : '';
      const streetStr = typeof data.street === 'string' ? data.street : '';
      const priceGBP = typeof data.priceGBP === 'number' ? data.priceGBP : 10;
      const paymentStatus = normalizePaymentStatus(data.paymentStatus);
      const paymentReference =
        typeof data.paymentReference === 'string' && data.paymentReference.trim()
          ? data.paymentReference.trim()
          : generatePaymentReference(id);
      const methodLabel = formatPaymentMethodLabel(
        typeof data.paymentMethod === 'string' ? data.paymentMethod : undefined,
      );
      const paymentNote =
        paymentStatus === 'paid'
          ? `Paid (${formatGBP(priceGBP)} · ${methodLabel} · Ref: ${paymentReference}) — Non-Refundable per policy`
          : paymentStatus === 'pending_owner_confirm'
          ? `Client clicked Paid (Ref: ${paymentReference}) — Non-Refundable per policy once sent`
          : `Pending in-app payment (Ref: ${paymentReference})`;

      const site = await loadLatestNormalizedSiteContent();
      const loyalty = await resolveBookingLoyaltyDetails(id, data, site);

      await Promise.race([
        sendPushAlertToOwner({
          title: `Booking Cancelled: ${clientName}`,
          body: `${dateStr} at ${timeStr} · ${houseStr} ${streetStr}`.trim(),
          tag: `cancel-${id}`,
          url: '/#owner-login',
        }).catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 3500)),
      ]);

      void sendOwnerEmailNotification(
        `❌ Booking Cancelled: ${clientName} (${dateStr} at ${timeStr})`,
        [
          `Hi Bailey, a booking was cancelled:`,
          `• Name: ${clientName}`,
          `• Slot: ${dateStr} at ${timeStr}`,
          `• Address: ${houseStr} ${streetStr}`,
          `• Client Loyalty Tier: ${loyalty.ownerTierLine}`,
          `• Client Savings: ${loyalty.ownerSavingsLine}`,
          `• Service Price For Client: ${loyalty.ownerPriceLine}`,
          `• Payment: ${paymentNote}`,
          ``,
          `That time slot is now free again on your calendar.`,
        ].join('\n'),
        { kind: 'cancelled' },
      );

      res.json({
        ok: true,
        alreadyCancelled: false,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not cancel booking.',
      });
    }
  });

  app.get('/api/push/vapid-public-key', (_req: Request, res: Response) => {
    res.json({ publicKey: VAPID_KEYS.publicKey });
  });

  app.post('/api/push/status', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    try {
      const subsSnap = await getDocs(
        query(
          collection(db, 'pushSubscriptions'),
          where('status', '==', 'active'),
          limit(25),
        ),
      );
      const devices = subsSnap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          deviceLabel: typeof data.deviceLabel === 'string' ? data.deviceLabel : 'Device',
        };
      });
      res.json({ activeCount: devices.length, devices });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not check subscribed devices.',
      });
    }
  });

  app.post('/api/push/subscribe', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    const sub = req.body?.subscription as
      | { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }
      | undefined;
    const endpoint = typeof sub?.endpoint === 'string' ? sub.endpoint.trim() : '';
    const p256dh = typeof sub?.keys?.p256dh === 'string' ? sub.keys.p256dh.trim() : '';
    const auth = typeof sub?.keys?.auth === 'string' ? sub.keys.auth.trim() : '';
    const rawLabel = typeof req.body?.deviceLabel === 'string' ? req.body.deviceLabel.trim() : 'Owner Device';
    const deviceLabel = (rawLabel || 'Owner Device').slice(0, 100);

    if (!endpoint.startsWith('https://') || endpoint.length > 1500 || p256dh.length < 10 || auth.length < 8) {
      res.status(400).json({ error: 'Invalid push subscription payload.' });
      return;
    }

    try {
      const subId = hashEndpointId(endpoint);
      const subRef = doc(db, 'pushSubscriptions', subId);
      const existingSnap = await getDoc(subRef);
      if (existingSnap.exists()) {
        await updateDoc(subRef, {
          endpoint,
          p256dh,
          auth,
          deviceLabel,
          status: 'active',
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(subRef, {
          endpoint,
          p256dh,
          auth,
          deviceLabel,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      res.json({ ok: true, id: subId });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not save device push subscription.',
      });
    }
  });

  app.post('/api/push/unsubscribe', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    const endpoint = typeof req.body?.endpoint === 'string' ? req.body.endpoint.trim() : '';
    if (!endpoint) {
      res.status(400).json({ error: 'Missing endpoint.' });
      return;
    }
    try {
      const subId = hashEndpointId(endpoint);
      const subRef = doc(db, 'pushSubscriptions', subId);
      const snap = await getDoc(subRef);
      if (snap.exists()) {
        await updateDoc(subRef, {
          status: 'disabled',
          updatedAt: serverTimestamp(),
        });
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not disable device alerts.',
      });
    }
  });

  app.post('/api/push/test', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    try {
      const result = await sendPushAlertToOwner({
        title: "Test Alert — Bailey's car interior cleaning service ®",
        body: 'Live booking & cancellation push alerts are working on this device!',
        tag: `test-${Date.now()}`,
        url: '/#owner-login',
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not send test push notification.',
      });
    }
  });

  app.post('/api/email/status', (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    const cfg = getEmailProviderConfig();
    res.json({
      ok: true,
      configured: cfg.configured,
      provider: cfg.provider,
      targetEmail: OWNER_TARGET_EMAIL,
      recentEmails: recentOwnerEmails,
    });
  });

  app.post('/api/owner/email-schedule/save', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    const rawSchedule = req.body?.emailSchedule;
    if (!rawSchedule || typeof rawSchedule !== 'object') {
      res.status(400).json({ error: 'Missing emailSchedule settings.' });
      return;
    }

    try {
      const existingSnap = await getDoc(doc(db, 'siteContent', 'config'));
      const existingRaw = existingSnap.exists()
        ? (existingSnap.data() as Record<string, unknown>)
        : {};
      const normalized = normalizeSiteContent({
        ...existingRaw,
        emailSchedule: rawSchedule,
      });

      await setDoc(doc(db, 'siteContent', 'config'), {
        ...normalized,
        updatedAt: serverTimestamp(),
      });

      cachedSiteKnowledge = {
        site: normalized,
        promptContext: buildPromptContextFromSite(normalized),
        expiresAt: Date.now() + 5 * 60_000,
      };
      aiSearchCache.clear();

      // Immediately sweep due bookings with the newly saved schedule
      const dispatched = await runScheduledClientEmails(req, { manualRun: true });

      res.json({
        ok: true,
        emailSchedule: normalized.emailSchedule,
        content: normalized,
        dispatchedCount: dispatched.length,
        dispatched,
        recentEmails: recentOwnerEmails,
      });
    } catch (err) {
      console.error('Error saving email schedule:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not save email timing settings.',
      });
    }
  });

  // Public/browser heartbeat sweep endpoint to ensure automatic background checks run
  app.all('/api/email/sweep', async (req: Request, res: Response) => {
    try {
      const dispatched = await runScheduledClientEmails(req);
      res.json({
        ok: true,
        dispatchedCount: dispatched.length,
        dispatched,
      });
    } catch (err) {
      res.json({ ok: false, error: err instanceof Error ? err.message : 'Sweep error' });
    }
  });

  app.post('/api/owner/emails/run-due', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    try {
      const dispatched = await runScheduledClientEmails(req, { manualRun: true });
      res.json({
        ok: true,
        dispatchedCount: dispatched.length,
        dispatched,
        recentEmails: recentOwnerEmails,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not run due client email check.',
      });
    }
  });

  app.post('/api/owner/emails/queue', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    try {
      const [bookingsSnap, site] = await Promise.all([
        getDocs(
          query(
            collection(db, 'bookings'),
            where('status', '==', 'confirmed'),
            limit(50),
          ),
        ),
        loadLatestNormalizedSiteContent(),
      ]);
      const es = site.emailSchedule;
      const now = Date.now();

      const bookings = bookingsSnap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          const dateStr = typeof data.date === 'string' ? data.date : '';
          const timeStr = typeof data.startTime === 'string' ? data.startTime : '';
          const payStatus = normalizePaymentStatus(data.paymentStatus);
          const isPaid = payStatus === 'paid';
          const createdAtMs =
            data.createdAt && typeof (data.createdAt as Timestamp).toMillis === 'function'
              ? (data.createdAt as Timestamp).toMillis()
              : 0;
          const confirmedAtMs =
            data.paymentConfirmedAt && typeof (data.paymentConfirmedAt as Timestamp).toMillis === 'function'
              ? (data.paymentConfirmedAt as Timestamp).toMillis()
              : data.updatedAt && typeof (data.updatedAt as Timestamp).toMillis === 'function'
                ? (data.updatedAt as Timestamp).toMillis()
                : createdAtMs;

          const makeItem = (kind: ClientEmailKind) => {
            if (kind === 'client_booked') {
              if (data.clientBookedEmailSent === true) return { kind, state: 'sent' as const, dueAtMs: 0 };
              if (!es.clientBookedEnabled) return { kind, state: 'disabled' as const, dueAtMs: 0 };
              if (isPaid) return { kind, state: 'skipped_paid' as const, dueAtMs: 0 };
              const dueAtMs = createdAtMs > 0 ? createdAtMs + es.clientBookedDelayMinutes * 60_000 : 0;
              return { kind, state: dueAtMs > 0 && now >= dueAtMs ? ('due' as const) : ('scheduled' as const), dueAtMs };
            }
            // client_confirm
            if (data.clientConfirmEmailSent === true) return { kind, state: 'sent' as const, dueAtMs: 0 };
            if (!es.clientConfirmEnabled) return { kind, state: 'disabled' as const, dueAtMs: 0 };
            if (!isPaid) return { kind, state: 'waiting_paid' as const, dueAtMs: 0 };
            const dueAtMs = confirmedAtMs > 0 ? confirmedAtMs + es.clientConfirmDelayMinutes * 60_000 : 0;
            return { kind, state: dueAtMs > 0 && now >= dueAtMs ? ('due' as const) : ('scheduled' as const), dueAtMs };
          };

          return {
            id: d.id,
            name: typeof data.name === 'string' ? data.name : 'Client',
            email: typeof data.email === 'string' ? data.email : '',
            date: dateStr,
            startTime: timeStr,
            service: typeof data.service === 'string' ? data.service : '',
            paymentStatus: payStatus,
            emails: [
              makeItem('client_booked'),
              makeItem('client_confirm'),
            ],
          };
        })
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));

      res.json({
        ok: true,
        serverNowMs: now,
        emailSchedule: es,
        bookings,
        recentEmails: recentOwnerEmails,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not load scheduled email queue.',
      });
    }
  });

  app.post('/api/owner/bookings/send-client-email', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    const bookingId = typeof req.body?.bookingId === 'string' ? req.body.bookingId.trim() : '';
    const rawKind = typeof req.body?.kind === 'string' ? req.body.kind.trim() : '';
    const allowedKinds = new Set<ClientEmailKind>([
      'client_booked',
      'client_confirm',
    ]);
    if (!/^[a-zA-Z0-9_-]{3,128}$/.test(bookingId) || !allowedKinds.has(rawKind as ClientEmailKind)) {
      res.status(400).json({ error: 'Invalid bookingId or client email type.' });
      return;
    }

    try {
      const bookingSnap = await getDoc(doc(db, 'bookings', bookingId));
      if (!bookingSnap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      const data = bookingSnap.data() as Record<string, unknown>;
      const site = await loadLatestNormalizedSiteContent();
      const result = await dispatchSingleClientEmailForBooking(
        bookingId,
        data,
        rawKind as ClientEmailKind,
        site,
        getDynamicBaseUrl(req),
        { bypassScheduleDisabled: true },
      );
      if (!result.entry) {
        res.status(400).json({ error: result.reason || 'Could not send email for this booking.' });
        return;
      }
      res.json({
        ok: result.sent,
        entry: result.entry,
        recentEmails: recentOwnerEmails,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not send client email right now.',
      });
    }
  });

  app.post('/api/owner/emails/send-missing', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    const forceBookingId =
      typeof req.body?.bookingId === 'string' && req.body.bookingId.trim()
        ? req.body.bookingId.trim()
        : undefined;
    const forceAll = req.body?.forceAll !== false;
    const results = await sendPendingClientEmails(forceBookingId, forceAll);
    res.json({
      ok: true,
      sentCount: results.length,
      details: results,
      recentEmails: recentOwnerEmails,
    });
  });

  function buildSampleEmailForKind(
    kind: AllEmailKind,
    site: ReturnType<typeof normalizeSiteContent>,
    baseUrl: string,
    isTestPreviewLabel = true,
  ): {
    kind: AllEmailKind;
    title: string;
    recipientLabel: 'To Client' | 'To Bailey';
    recipientEmail: string;
    subject: string;
    text: string;
  } {
    const nowLabel = new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date());
    const sampleName = 'Test Neighbour';
    const sampleEmail = 'neighbour@example.com';
    const samplePhone = '07700 900123';
    const sampleService = 'Deep Clean';
    const sampleStandardPrice = 15;
    const samplePrice = 14.7;
    const sampleDate = '2026-08-14';
    const sampleOldDate = '2026-08-12';
    const sampleTime = '10:00';
    const sampleNewTime = '11:30';
    const sampleRef = 'BC-TEST1';
    const sampleLoyalty = buildBookingLoyaltyDetails({
      completedCleansCount: 5,
      standardPriceGBP: sampleStandardPrice,
      clientPriceGBP: samplePrice,
      historicalSavedGBP: 0.75,
      currentCountedInCompleted: false,
    });

    const wrapPreview = (recipientTag: 'To Client' | 'To Bailey', subj: string, body: string, bannerNote: string) =>
      isTestPreviewLabel
        ? {
            subject: `[TEST · ${recipientTag}] ${subj}`,
            text: [`(${bannerNote} · ${nowLabel})`, ``, body].join('\n'),
          }
        : { subject: subj, text: body };

    if (kind === 'client_booked') {
      const built = buildClientBookedEmailContent(site, {
        clientName: sampleName,
        dateStr: sampleDate,
        timeStr: sampleTime,
        houseStr: '12',
        streetStr: 'Abbotside Close',
        carStr: 'Ford Fiesta',
        serviceStr: sampleService,
        priceGBP: samplePrice,
        payRef: sampleRef,
        loyalty: sampleLoyalty,
      });
      const wrapped = wrapPreview(
        'To Client',
        built.subject,
        built.text,
        "TEST PREVIEW — emailed straight to the client's booking email address right when they book",
      );
      return { kind, title: 'Client Booked + Monzo.me Link', recipientLabel: 'To Client', recipientEmail: sampleEmail, ...wrapped };
    }

    if (kind === 'booked') {
      const subj = `🚗 New Provisional Booking (Pending Payment ${formatGBPCompact(samplePrice)}): ${sampleName} (${sampleDate} at ${sampleTime})`;
      const body = [
        `Hi Bailey! A new car clean slot has been held provisionally while awaiting payment:`,
        `• Name: ${sampleName}`,
        `• When: ${sampleDate} at ${sampleTime}`,
        `• Address: 12 Abbotside Close`,
        `• Car: Ford Fiesta`,
        `• Service: ${sampleService} (${formatGBP(samplePrice)} · Ref: ${sampleRef})`,
        `• Client Loyalty Tier: ${sampleLoyalty.ownerTierLine}`,
        `• Client Savings: ${sampleLoyalty.ownerSavingsLine}`,
        `• Service Price For Client: ${sampleLoyalty.ownerPriceLine}`,
        `• Client Payment Link Email: SENT to ${sampleEmail}`,
        `• Payment status: NOT officially confirmed yet — the client was clearly told their appointment won't go ahead until payment is completed and you click Confirm Paid in Owner Log In.`,
        ``,
        `Instant phone & browser push alerts were also sent to your devices.`,
      ].join('\n');
      const wrapped = wrapPreview('To Bailey', subj, body, 'TEST PREVIEW — emailed to Bailey automatically right when a client creates a booking');
      return { kind, title: 'Owner New Booking Alert', recipientLabel: 'To Bailey', recipientEmail: OWNER_TARGET_EMAIL, ...wrapped };
    }

    if (kind === 'payment') {
      const subj = `💳 ACTION NEEDED: Confirm Payment (${formatGBPCompact(samplePrice)} · Monzo.me) — ${sampleName}`;
      const body = [
        `Hi Bailey! ${sampleName} marked their ${formatGBP(samplePrice)} payment as sent via Monzo.me and is waiting for your confirmation.`,
        ``,
        `Incoming Payment Summary:`,
        `• Payment Method: Monzo.me`,
        `• Amount Expected: ${formatGBP(samplePrice)}`,
        `• Service Price For Client: ${sampleLoyalty.ownerPriceLine}`,
        `• Client Loyalty Tier: ${sampleLoyalty.ownerTierLine}`,
        `• Client Savings: ${sampleLoyalty.ownerSavingsLine}`,
        `• Payment Reference: ${sampleRef}`,
        `• Client: ${sampleName} (${samplePhone})`,
        `• Slot (held as pending confirm): ${sampleDate} at ${sampleTime}`,
        `• Address: 12 Abbotside Close`,
        `• Vehicle: Ford Fiesta`,
        `• Package: ${sampleService}`,
        ``,
        `Next step: Open Owner Log In on your website and click "Confirm Paid & Email Client" once you verify the payment in Monzo.`,
      ].join('\n');
      const wrapped = wrapPreview('To Bailey', subj, body, 'TEST PREVIEW — emailed to Bailey when a client taps "I\'ve Paid via Monzo.me"');
      return { kind, title: 'Client Tapped "I\'ve Paid"', recipientLabel: 'To Bailey', recipientEmail: OWNER_TARGET_EMAIL, ...wrapped };
    }

    if (kind === 'client_confirm') {
      const built = buildClientConfirmEmailContent(site, {
        clientName: sampleName,
        clientEmail: sampleEmail,
        clientPhone: samplePhone,
        dateStr: sampleDate,
        timeStr: sampleTime,
        houseStr: '12',
        streetStr: 'Abbotside Close',
        carStr: 'Ford Fiesta',
        serviceStr: sampleService,
        priceGBP: samplePrice,
        payRef: sampleRef,
        methodLabel: 'Monzo.me',
        loyalty: sampleLoyalty,
      });
      const wrapped = wrapPreview('To Client', built.subject, built.text, 'TEST PREVIEW — emailed to the client when you click "Confirm Paid & Email Client"');
      return { kind, title: 'Client Official Confirmation', recipientLabel: 'To Client', recipientEmail: sampleEmail, ...wrapped };
    }

    if (kind === 'reschedule') {
      const built = buildClientRescheduleEmailContent(site, {
        clientName: sampleName,
        clientEmail: sampleEmail,
        clientPhone: samplePhone,
        dateStr: sampleDate,
        timeStr: sampleNewTime,
        oldDateStr: sampleOldDate,
        oldTimeStr: sampleTime,
        houseStr: '12',
        streetStr: 'Abbotside Close',
        carStr: 'Ford Fiesta',
        serviceStr: sampleService,
        priceGBP: samplePrice,
        payRef: sampleRef,
        isPaid: true,
        loyalty: sampleLoyalty,
      });
      const wrapped = wrapPreview('To Client', built.subject, built.text, 'TEST PREVIEW — sent to the client when they reschedule their appointment');
      return { kind, title: 'Client Appointment Rescheduled', recipientLabel: 'To Client', recipientEmail: sampleEmail, ...wrapped };
    }

    if (kind === 'owner_reschedule') {
      const built = buildOwnerRescheduleEmailContent(site, {
        clientName: sampleName,
        clientEmail: sampleEmail,
        clientPhone: samplePhone,
        dateStr: sampleDate,
        timeStr: sampleNewTime,
        oldDateStr: sampleOldDate,
        oldTimeStr: sampleTime,
        houseStr: '12',
        streetStr: 'Abbotside Close',
        carStr: 'Ford Fiesta',
        serviceStr: sampleService,
        priceGBP: samplePrice,
        payRef: sampleRef,
        clientEmailStatusLine: `SENT to ${sampleEmail}`,
        loyalty: sampleLoyalty,
      });
      const wrapped = wrapPreview('To Bailey', built.subject, built.text, 'TEST PREVIEW — emailed to Bailey when a client reschedules their appointment');
      return { kind, title: 'Owner Appointment Rescheduled Alert', recipientLabel: 'To Bailey', recipientEmail: OWNER_TARGET_EMAIL, ...wrapped };
    }

    // cancelled
    const subj = `❌ Booking Cancelled: ${sampleName} (${sampleDate} at 14:00)`;
    const body = [
      `Hi Bailey, a booking was cancelled:`,
      `• Name: ${sampleName}`,
      `• Slot: ${sampleDate} at 14:00`,
      `• Address: 12 Abbotside Close`,
      `• Car: Vauxhall Corsa`,
      `• Client Loyalty Tier: ${sampleLoyalty.ownerTierLine}`,
      `• Client Savings: ${sampleLoyalty.ownerSavingsLine}`,
      `• Service Price For Client: ${sampleLoyalty.ownerPriceLine}`,
      `• Payment: Paid (${formatGBP(samplePrice)} · Monzo.me · Ref: ${sampleRef}) — Non-Refundable per policy`,
      ``,
      `That time slot is now free again on your calendar.`,
    ].join('\n');
    const wrapped = wrapPreview('To Bailey', subj, body, 'TEST PREVIEW — emailed to Bailey when a client cancels via Client Log In');
    return { kind: 'cancelled', title: 'Booking Cancelled Alert', recipientLabel: 'To Bailey', recipientEmail: OWNER_TARGET_EMAIL, ...wrapped };
  }

  app.post('/api/email/preview', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }

    const rawKind = typeof req.body?.kind === 'string' ? req.body.kind : 'client_confirm';
    if (!ALL_EMAIL_KINDS.includes(rawKind as AllEmailKind)) {
      res.status(400).json({ error: 'Invalid email preview kind.' });
      return;
    }
    const kind = rawKind as AllEmailKind;

    try {
      const baseSite = await loadLatestNormalizedSiteContent();
      const draftCustom =
        req.body?.emailCustomization && typeof req.body.emailCustomization === 'object'
          ? (req.body.emailCustomization as Record<string, unknown>)
          : undefined;
      const draftConfirm =
        req.body?.confirmationFields && typeof req.body.confirmationFields === 'object'
          ? (req.body.confirmationFields as Record<string, unknown>)
          : undefined;

      const mergedSite = normalizeSiteContent({
        ...baseSite,
        ...(draftConfirm
          ? {
              monzoPayment: {
                ...baseSite.monzoPayment,
                ...(typeof draftConfirm.clientConfirmEmailSubject === 'string'
                  ? { clientConfirmEmailSubject: draftConfirm.clientConfirmEmailSubject }
                  : {}),
                ...(typeof draftConfirm.clientConfirmEmailNote === 'string'
                  ? { clientConfirmEmailNote: draftConfirm.clientConfirmEmailNote }
                  : {}),
              },
            }
          : {}),
        ...(draftCustom
          ? { emailCustomization: { ...baseSite.emailCustomization, ...draftCustom } }
          : {}),
      });

      const baseUrl = getDynamicBaseUrl(req);
      const sample = buildSampleEmailForKind(kind, mergedSite, baseUrl, false);
      const html = buildRichEmailHtml({
        subject: sample.subject,
        textContent: sample.text,
        kind,
        baseUrl,
        contactEmail: mergedSite.contact.email,
        branding: mergedSite.emailCustomization,
        previewAssetMode: 'web',
      });

      res.json({
        ok: true,
        kind,
        title: sample.title,
        recipientLabel: sample.recipientLabel,
        recipientEmail: sample.recipientEmail,
        subject: sample.subject,
        text: sample.text,
        html,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not render live email preview.',
      });
    }
  });

  app.post('/api/email/verify-all', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }

    const startedAt = Date.now();
    try {
      const baseSite = await loadLatestNormalizedSiteContent();
      const draftCustom =
        req.body?.emailCustomization && typeof req.body.emailCustomization === 'object'
          ? (req.body.emailCustomization as Record<string, unknown>)
          : undefined;
      const draftConfirm =
        req.body?.confirmationFields && typeof req.body.confirmationFields === 'object'
          ? (req.body.confirmationFields as Record<string, unknown>)
          : undefined;

      const site =
        draftCustom || draftConfirm
          ? normalizeSiteContent({
              ...baseSite,
              ...(draftConfirm
                ? {
                    monzoPayment: {
                      ...baseSite.monzoPayment,
                      ...(typeof draftConfirm.clientConfirmEmailSubject === 'string'
                        ? { clientConfirmEmailSubject: draftConfirm.clientConfirmEmailSubject }
                        : {}),
                      ...(typeof draftConfirm.clientConfirmEmailNote === 'string'
                        ? { clientConfirmEmailNote: draftConfirm.clientConfirmEmailNote }
                        : {}),
                    },
                  }
                : {}),
              ...(draftCustom
                ? { emailCustomization: { ...baseSite.emailCustomization, ...draftCustom } }
                : {}),
            })
          : baseSite;

      const baseUrl = getDynamicBaseUrl(req);
      const cfg = getEmailProviderConfig();

      // Verify configured mail transport once before dispatching all 7 checks
      let transportVerified = false;
      let transportError = '';
      if (cfg.provider === 'resend') {
        transportVerified = cfg.resendApiKey.startsWith('re_');
        if (!transportVerified) {
          transportError = 'Invalid Resend API key format.';
        }
      } else if (cfg.provider === 'smtp') {
        try {
          const verifyTransporter = nodemailer.createTransport({
            host: cfg.smtpHost,
            port: cfg.smtpPort,
            secure: cfg.smtpPort === 465,
            auth: { user: cfg.smtpUser, pass: cfg.smtpPass },
          });
          await Promise.race([
            verifyTransporter.verify(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('SMTP verify timed out')), 4500)),
          ]);
          transportVerified = true;
        } catch (err) {
          transportVerified = false;
          transportError = err instanceof Error ? err.message : 'SMTP verification failed.';
        }
      } else {
        transportError = 'No live SMTP or Resend credentials configured yet (running Ethereal preview check).';
      }

      // Create one pooled Ethereal SMTP account so all 7 emails transmit and generate real preview links quickly
      const pooledEthereal = !transportVerified ? await createPooledEtherealSession() : null;
      const attachments = getEmailInlineAttachments(site.emailCustomization);

      const results = await Promise.all(
        ALL_EMAIL_KINDS.map(async (kind) => {
          const t0 = Date.now();
          const built = buildSampleEmailForKind(kind, site, baseUrl, true);
          const html = buildRichEmailHtml({
            subject: built.subject,
            textContent: built.text,
            kind,
            baseUrl,
            contactEmail: site.contact.email,
            branding: site.emailCustomization,
            previewAssetMode: 'cid',
          });

          const unreplacedTokens = Array.from(
            new Set([
              ...(built.subject.match(/\{[a-zA-Z0-9_]+\}/g) ?? []),
              ...(built.text.match(/\{[a-zA-Z0-9_]+\}/g) ?? []),
            ]),
          );
          const templateOk =
            built.subject.trim().length > 0 &&
            built.text.trim().length > 20 &&
            html.includes('<!DOCTYPE html>') &&
            unreplacedTokens.length === 0;

          let deliveryStatus: 'sent' | 'preview' | 'failed' = 'failed';
          let deliveryProvider: 'resend' | 'smtp' | 'ethereal' | 'none' = 'none';
          let previewUrl = '';
          let error = '';

          if (transportVerified) {
            const entry = await sendOwnerEmailNotification(built.subject, built.text, {
              kind,
              allowEtherealPreview: true,
              html,
              baseUrl,
              contactEmail: site.contact.email,
              branding: site.emailCustomization,
              skipHistoryLog: true,
            });
            deliveryStatus = entry.status;
            deliveryProvider = entry.provider;
            previewUrl = entry.previewUrl || '';
            error = entry.error || '';
          } else {
            previewUrl = await generateEtherealPreviewUrl(
              OWNER_TARGET_EMAIL,
              built.subject,
              built.text,
              html,
              site.emailCustomization,
              pooledEthereal,
            );
            deliveryStatus = previewUrl ? 'preview' : templateOk ? 'preview' : 'failed';
            deliveryProvider = previewUrl ? 'ethereal' : 'none';
            error = transportError;
          }

          return {
            kind,
            title: built.title,
            recipientLabel: built.recipientLabel,
            recipientEmail: built.recipientEmail,
            subject: built.subject,
            templateOk,
            unreplacedTokens,
            htmlBytes: Buffer.byteLength(html, 'utf8'),
            attachmentsCount: attachments.length,
            deliveryStatus,
            provider: deliveryProvider,
            previewUrl,
            error,
            durationMs: Date.now() - t0,
          };
        }),
      );

      res.json({
        ok: true,
        totalChecked: results.length,
        templatesValidCount: results.filter((r) => r.templateOk).length,
        liveSentCount: results.filter((r) => r.deliveryStatus === 'sent').length,
        previewDeliveredCount: results.filter((r) => Boolean(r.previewUrl)).length,
        transportVerified,
        provider: cfg.provider,
        targetEmail: OWNER_TARGET_EMAIL,
        transportError,
        totalDurationMs: Date.now() - startedAt,
        results,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not run full verification check across all emails.',
      });
    }
  });

  app.post('/api/email/test', async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }

    const rawKind = typeof req.body?.kind === 'string' ? req.body.kind : 'booked';
    if (!ALL_EMAIL_KINDS.includes(rawKind as AllEmailKind)) {
      res.status(400).json({ error: 'Invalid test email type.' });
      return;
    }
    const kind = rawKind as AllEmailKind;

    try {
      const site = await loadLatestNormalizedSiteContent();
      const baseUrl = getDynamicBaseUrl(req);
      const built = buildSampleEmailForKind(kind, site, baseUrl, true);
      const cfg = getEmailProviderConfig();
      const entry = await sendOwnerEmailNotification(built.subject, built.text, {
        kind,
        allowEtherealPreview: true,
        baseUrl,
        contactEmail: site.contact.email,
        branding: site.emailCustomization,
      });

      res.json({
        ok: true,
        configured: cfg.configured,
        entry,
        recentEmails: recentOwnerEmails,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not send test email.',
      });
    }
  });

  app.post('/api/email/clear', (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isAuthorizedOwnerRequest(req, password)) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }
    recentOwnerEmails.length = 0;
    savePersistedEmailLogs(recentOwnerEmails);
    res.json({ ok: true, recentEmails: [] });
  });

  app.post('/api/notifications/booking-event', async (req: Request, res: Response) => {
    const type = req.body?.type === 'cancelled' ? 'cancelled' : 'booked';
    const bookingId = typeof req.body?.bookingId === 'string' ? req.body.bookingId.trim() : '';
    if (!bookingId) {
      res.status(400).json({ error: 'Missing bookingId.' });
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'bookings', bookingId));
      if (!snap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      const expectedStatus = type === 'booked' ? 'confirmed' : 'cancelled';
      if (data.status !== expectedStatus) {
        res.status(409).json({ error: 'Booking status mismatch.' });
        return;
      }
      const clientName = typeof data.name === 'string' ? data.name : 'Client';
      const dateStr = typeof data.date === 'string' ? data.date : '';
      const timeStr = typeof data.startTime === 'string' ? data.startTime : '';
      const houseStr = typeof data.houseNumber === 'string' ? data.houseNumber : '';
      const streetStr = typeof data.street === 'string' ? data.street : '';
      const price = typeof data.priceGBP === 'number' ? data.priceGBP : 5;
      const car = typeof data.carMakeModel === 'string' ? data.carMakeModel : '';

      const result = await sendPushAlertToOwner({
        title:
          type === 'booked'
            ? `New Booking: ${clientName} (£${price})`
            : `Booking Cancelled: ${clientName}`,
        body: `${dateStr} at ${timeStr} · ${houseStr} ${streetStr}${car ? ` · ${car}` : ''}`.trim(),
        tag: `${type}-${bookingId}`,
        url: '/#owner-login',
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not dispatch booking notification.',
      });
    }
  });

  app.post('/api/bookings/reschedule', async (req: Request, res: Response) => {
    const bookingId = typeof req.body?.bookingId === 'string' ? req.body.bookingId.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const cancelToken = typeof req.body?.cancelToken === 'string' ? req.body.cancelToken.trim() : '';
    const ownerPassword = typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    const isOwnerBypass = isAuthorizedOwnerRequest(req, ownerPassword);

    const newDate = typeof req.body?.newDate === 'string' ? req.body.newDate.trim() : '';
    const newStartTime = typeof req.body?.newStartTime === 'string' ? req.body.newStartTime.trim() : '';

    if (!/^[a-zA-Z0-9_-]{3,128}$/.test(bookingId)) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(newDate)) {
      res.status(400).json({ error: 'Invalid new date format (YYYY-MM-DD required).' });
      return;
    }
    if (!/^[0-9]{2}:[0-9]{2}$/.test(newStartTime)) {
      res.status(400).json({ error: 'Invalid start time format (HH:MM required).' });
      return;
    }

    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      const bookingSnap = await getDoc(bookingRef);
      if (!bookingSnap.exists()) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      const data = bookingSnap.data() as Record<string, unknown>;

      const tokenOk = cancelToken.length > 0 && data.cancelToken === cancelToken;
      const dbEmail = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
      const dbPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
      const clientCredsOk =
        email.length > 0 &&
        phone.length > 0 &&
        dbEmail === email &&
        normalizePhoneForMatch(dbPhone) === normalizePhoneForMatch(phone);

      if (!isOwnerBypass && !tokenOk && !clientCredsOk) {
        res.status(403).json({ error: 'Could not verify booking ownership.' });
        return;
      }

      if (data.status === 'cancelled') {
        res.status(409).json({ error: 'Cannot reschedule a cancelled booking.' });
        return;
      }

      const oldDate = typeof data.date === 'string' ? data.date : '';
      const oldStartTime = typeof data.startTime === 'string' ? data.startTime : '';
      const durationMinutes = typeof data.durationMinutes === 'number' ? data.durationMinutes : 120;

      // Check slot availability
      const { bookedSlots } = await getScheduleAndSlotsFromDb();
      const conflict = bookedSlots.some((s) => {
        if (s.status === 'cancelled' || s.bookingId === bookingId) return false;
        if (s.date !== newDate) return false;
        const existingStart = parseLondonDateTimeMs(s.date, s.startTime);
        const existingEnd = existingStart + s.durationMinutes * 60_000;
        const requestedStart = parseLondonDateTimeMs(newDate, newStartTime);
        const requestedEnd = requestedStart + durationMinutes * 60_000;
        return requestedStart < existingEnd && requestedEnd > existingStart;
      });

      if (conflict) {
        res.status(409).json({ error: 'That time slot is already booked or unavailable. Please choose another slot.' });
        return;
      }

      await updateDoc(bookingRef, {
        date: newDate,
        startTime: newStartTime,
        updatedAt: serverTimestamp(),
      });

      const slotRef = doc(db, 'bookedSlots', bookingId);
      const slotSnap = await getDoc(slotRef);
      if (slotSnap.exists()) {
        await updateDoc(slotRef, {
          date: newDate,
          startTime: newStartTime,
          durationMinutes,
          status: 'confirmed',
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(slotRef, {
          bookingId,
          date: newDate,
          startTime: newStartTime,
          durationMinutes,
          status: 'confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const clientName = typeof data.name === 'string' ? data.name : 'Client';
      const clientEmail = typeof data.email === 'string' ? data.email.trim() : '';
      const clientPhone = typeof data.phone === 'string' ? data.phone.trim() : '';
      const houseStr = typeof data.houseNumber === 'string' ? data.houseNumber : '';
      const streetStr = typeof data.street === 'string' ? data.street : '';
      const carStr = typeof data.carMakeModel === 'string' ? data.carMakeModel : '';
      const serviceStr = typeof data.service === 'string' ? data.service : 'Car Interior Clean';
      const priceGBP = typeof data.priceGBP === 'number' ? data.priceGBP : 10;
      const payRef = typeof data.paymentReference === 'string' ? data.paymentReference : generatePaymentReference(bookingId);
      const isPaid = normalizePaymentStatus(data.paymentStatus) === 'paid';
      const site = await loadLatestNormalizedSiteContent();
      const loyalty = await resolveBookingLoyaltyDetails(bookingId, data, site);

      let clientEmailResult: EmailLogEntry | null = null;
      if (clientEmail.includes('@')) {
        const builtClient = buildClientRescheduleEmailContent(site, {
          clientName,
          clientEmail,
          clientPhone,
          dateStr: newDate,
          timeStr: newStartTime,
          oldDateStr: oldDate,
          oldTimeStr: oldStartTime,
          houseStr,
          streetStr,
          carStr,
          serviceStr,
          priceGBP,
          payRef,
          isPaid,
          loyalty,
        });

        clientEmailResult = await sendEmailNotification(clientEmail, builtClient.subject, builtClient.text, {
          kind: 'reschedule',
          allowEtherealPreview: true,
          baseUrl: getPublicAppBaseUrl(req),
          contactEmail: site.contact.email,
          branding: site.emailCustomization,
        });
      }

      const clientEmailStatusLine = clientEmailResult
        ? `${clientEmailResult.status.toUpperCase()} to ${clientEmail}`
        : 'Skipped';
      const builtOwner = buildOwnerRescheduleEmailContent(site, {
        clientName,
        clientEmail,
        clientPhone,
        dateStr: newDate,
        timeStr: newStartTime,
        oldDateStr: oldDate,
        oldTimeStr: oldStartTime,
        houseStr,
        streetStr,
        carStr,
        serviceStr,
        priceGBP,
        payRef,
        clientEmailStatusLine,
        loyalty,
      });

      const ownerEmailResult = await sendOwnerEmailNotification(builtOwner.subject, builtOwner.text, {
        kind: 'owner_reschedule',
        allowEtherealPreview: true,
        branding: site.emailCustomization,
      });
      void sendPushAlertToOwner({
        title: `Rescheduled: ${clientName}`,
        body: `New slot: ${newDate} at ${newStartTime} · Open Owner Log In`,
        tag: `reschedule-${bookingId}`,
        url: '/#owner-login',
      }).catch(() => {});

      res.json({
        ok: true,
        bookingId,
        date: newDate,
        startTime: newStartTime,
        clientEmailResult,
        ownerEmailResult,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not reschedule booking.',
      });
    }
  });

  app.get('/api/search/prewarmed', (_req: Request, res: Response) => {
    const now = Date.now();
    const items: Record<string, string> = {};
    for (const [k, v] of aiSearchCache.entries()) {
      if (v.expiresAt > now && v.fullText.trim()) {
        items[k] = v.fullText;
      }
    }
    res.json({ items });
  });

  app.post('/api/search/ai', async (req: Request, res: Response) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!rawQuery) {
      res.status(400).json({ error: 'Please enter something to search.' });
      return;
    }

    if (containsInappropriateContent(rawQuery)) {
      res.status(400).json({
        blocked: true,
        error: 'Search blocked due to inappropriate content',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini AI Search is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const cacheKey = rawQuery.toLowerCase().replace(/\s+/g, ' ').slice(0, 200);
    const cached = aiSearchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('X-Accel-Buffering', 'no');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();
      res.write(`data: ${JSON.stringify({ chunk: cached.fullText, done: true })}\n\n`);
      res.end();
      return;
    }

    const tStart = Date.now();
    const primaryAc = new AbortController();
    const hedgeAc = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        primaryAc.abort();
        hedgeAc.abort();
      }
    });

    try {
      const site = await getCachedSiteContent();
      const promptContext = buildPromptContextForQuery(site, rawQuery);
      const ai = getSharedGenAiClient(apiKey);
      const systemInstruction = buildAiSystemInstruction(promptContext);

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('X-Accel-Buffering', 'no');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const contents = `Query: "${rawQuery.slice(0, 140)}"`;

      type StreamWinResult = { textOut: string; firstChunkMs: number; model: string };
      let winnerModel = '';
      let settledCount = 0;
      let hedgeStarted = false;
      let resolved = false;
      let firstError: unknown = null;

      const isWinner = (m: string) => winnerModel === m;
      const claimWin = (m: string) => {
        if (!winnerModel) {
          winnerModel = m;
          // Immediately abort the slower sibling stream so it never wastes sockets or blocks anything
          if (m === 'gemini-3.1-flash-lite') {
            hedgeAc.abort();
          } else {
            primaryAc.abort();
          }
          return true;
        }
        return winnerModel === m;
      };

      const result = await new Promise<StreamWinResult | null>((resolve, reject) => {
        const finishWith = (win: StreamWinResult | null) => {
          if (resolved) return;
          resolved = true;
          clearTimeout(hedgeTimer);
          clearTimeout(overallTimer);
          resolve(win);
        };

        const failWith = (err: unknown) => {
          if (resolved) return;
          resolved = true;
          clearTimeout(hedgeTimer);
          clearTimeout(overallTimer);
          reject(err);
        };

        const startHedge = () => {
          if (resolved || winnerModel || hedgeStarted) return;
          hedgeStarted = true;
          void runCandidate('gemini-4-hydrogen', ThinkingLevel.LOW, hedgeAc);
        };

        const runCandidate = async (
          model: string,
          thinkingLevel: ThinkingLevel,
          ac: AbortController,
        ) => {
          try {
            const stream = await ai.models.generateContentStream({
              model,
              contents,
              config: {
                systemInstruction,
                thinkingConfig: { thinkingLevel },
                abortSignal: ac.signal,
              },
            });

            let textOut = '';
            let firstChunkMs = 0;
            let won = false;

            for await (const chunk of stream) {
              if (resolved || (winnerModel && !isWinner(model)) || ac.signal.aborted) {
                break;
              }
              const piece = chunk.text ?? '';
              if (!piece) continue;
              if (!won) {
                if (!claimWin(model)) {
                  break;
                }
                won = true;
                firstChunkMs = Date.now() - tStart;
                clearTimeout(hedgeTimer);
              }
              textOut += piece;
              if (!res.writableEnded) {
                res.write(`data: ${JSON.stringify({ chunk: piece })}\n\n`);
              }
            }

            if (won && textOut.trim()) {
              finishWith({ textOut, firstChunkMs, model });
              return;
            }
          } catch (err) {
            if (!ac.signal.aborted && !firstError) {
              firstError = err;
            }
            if (isWinner(model)) {
              failWith(err);
              return;
            }
          }

          settledCount += 1;
          if (!winnerModel && !hedgeStarted) {
            clearTimeout(hedgeTimer);
            startHedge();
            return;
          }
          if (settledCount >= 2 && !winnerModel) {
            if (firstError) {
              failWith(firstError);
            } else {
              finishWith(null);
            }
          }
        };

        // Start hedge only if primary hasn't emitted its first token within 450ms
        const hedgeTimer = setTimeout(startHedge, 450);
        const overallTimer = setTimeout(() => {
          primaryAc.abort();
          hedgeAc.abort();
          finishWith(null);
        }, 12_000);

        void runCandidate('gemini-3.1-flash-lite', ThinkingLevel.MINIMAL, primaryAc);
      });

      const fullText = result?.textOut ?? '';
      const firstChunkMs = result?.firstChunkMs ?? 0;
      console.log(
        `[ai-search] q="${cacheKey}" model=${result?.model ?? 'none'} firstChunk=${firstChunkMs}ms total=${Date.now() - tStart}ms`,
      );

      if (!fullText.trim()) {
        res.write(`data: ${JSON.stringify({ error: 'AI Search returned an empty response. Please try again.' })}\n\n`);
        res.end();
        return;
      }

      if (aiSearchCache.size >= 100) {
        const oldestKey = aiSearchCache.keys().next().value;
        if (oldestKey) aiSearchCache.delete(oldestKey);
      }
      aiSearchCache.set(cacheKey, {
        fullText,
        expiresAt: Date.now() + 15 * 60_000,
      });

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      console.error('Gemini AI search error:', err);
      const rawMessage =
        err instanceof Error ? err.message : 'AI Search is temporarily unavailable.';
      const message =
        rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE')
          ? 'AI Search is temporarily busy. Please try again in a second.'
          : rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')
            ? 'Please check your Gemini API key in Settings > Secrets.'
            : rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')
              ? 'AI Search rate limit reached. Please wait a moment and try again.'
              : rawMessage;
      if (!res.headersSent) {
        const status =
          message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
            ? 403
            : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
              ? 429
              : 500;
        res.status(status).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
