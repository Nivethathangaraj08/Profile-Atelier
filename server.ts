import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import Joi from 'joi';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

export const PROFILE_LIMITS = {
  maxNameLength: 80,
  maxBioLength: 240,
  maxImageUrlLength: 2048,
};

interface ProfilePayload {
  name: string;
  bio: string;
  imageUrl: string;
}

const profileSchema = Joi.object<ProfilePayload>({
  name: Joi.string()
    .trim()
    .min(1)
    .max(PROFILE_LIMITS.maxNameLength)
    .required()
    .messages({
      'any.required': 'Name is required.',
      'string.base': 'Name must be a text string.',
      'string.empty': 'Name cannot be blank.',
      'string.min': 'Name cannot be blank.',
      'string.max': `Name must be ${PROFILE_LIMITS.maxNameLength} characters or fewer.`,
    }),
  bio: Joi.string()
    .trim()
    .min(1)
    .max(PROFILE_LIMITS.maxBioLength)
    .required()
    .messages({
      'any.required': 'Bio is required.',
      'string.base': 'Bio must be a text string.',
      'string.empty': 'Bio cannot be blank.',
      'string.min': 'Bio cannot be blank.',
      'string.max': `Bio must be ${PROFILE_LIMITS.maxBioLength} characters or fewer.`,
    }),
  imageUrl: Joi.string()
    .trim()
    .min(1)
    .max(PROFILE_LIMITS.maxImageUrlLength)
    .pattern(/^https:\/\//)
    .uri({ scheme: ['https'] })
    .custom((value: string, helpers) => {
      try {
        const parsed = new URL(value);
        if (parsed.protocol !== 'https:') {
          return helpers.error('string.httpsRequired');
        }
        if (
          !parsed.hostname ||
          (parsed.hostname !== 'localhost' && !parsed.hostname.includes('.'))
        ) {
          return helpers.error('string.httpsDomain');
        }
        if (parsed.username || parsed.password) {
          return helpers.error('string.noCredentials');
        }
        return value;
      } catch {
        return helpers.error('string.uri');
      }
    })
    .required()
    .messages({
      'any.required': 'Image URL is required.',
      'string.base': 'Image URL must be a text string.',
      'string.empty': 'Image URL cannot be blank.',
      'string.max': `Image URL must be ${PROFILE_LIMITS.maxImageUrlLength} characters or fewer.`,
      'string.pattern.base': 'Image URL must start with https://',
      'string.uri': 'Enter a valid https:// image URL.',
      'string.httpsRequired': 'Image URL must use the https:// protocol.',
      'string.httpsDomain':
        'Image URL must include a valid domain name (for example, https://example.com/photo.jpg).',
      'string.noCredentials': 'Image URL must not contain embedded username or password.',
    }),
}).options({ abortEarly: false, stripUnknown: true });

function formatJoiErrors(error: Joi.ValidationError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const detail of error.details) {
    const field = String(detail.path[0] ?? 'form');
    if (!fieldErrors[field]) {
      fieldErrors[field] = detail.message;
    }
  }
  return fieldErrors;
}

async function startServer() {
  const app = express();

  app.disable('x-powered-by');

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({
        success: false,
        message: 'Request body must be valid JSON.',
        errors: {
          form: 'Request body must be valid JSON.',
        },
      });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.post(['/profile', '/api/profile'], (req: Request, res: Response) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({
        success: false,
        message: 'Expected a JSON object with name, bio, and imageUrl.',
        errors: {
          form: 'Expected a JSON object with name, bio, and imageUrl.',
        },
      });
      return;
    }

    const { error, value } = profileSchema.validate(req.body);

    if (error) {
      const errors = formatJoiErrors(error);
      const firstError = Object.values(errors)[0] ?? 'Please fix the highlighted fields.';
      res.status(400).json({
        success: false,
        message: firstError,
        errors,
      });
      return;
    }

    const profile = {
      id: crypto.randomUUID(),
      name: value.name,
      bio: value.bio,
      imageUrl: value.imageUrl,
      createdAt: new Date().toISOString(),
    };

    res.status(201).json({
      success: true,
      profile,
    });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
