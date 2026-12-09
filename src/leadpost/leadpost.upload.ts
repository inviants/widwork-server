import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";

import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { AppError } from "../middlewares/app-error.js";

// ==========================================
// UPLOAD DIRECTORY
// ==========================================

const uploadDirectory = path.resolve(
  process.cwd(),
  "uploads",
  "leads"
);

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

// ==========================================
// ALLOWED FILE TYPES
// ==========================================

const allowedDocumentTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

const allowedAudioTypes = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/mp4",
  "audio/aac",
  "audio/ogg",
  "audio/webm",
  "audio/3gpp",
  "video/webm",
];

// ==========================================
// FILE EXTENSIONS
// ==========================================

const allowedDocumentExtensions = [
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
];

const allowedAudioExtensions = [
  ".mp3",
  ".wav",
  ".m4a",
  ".aac",
  ".ogg",
  ".webm",
  ".3gp",
];

// ==========================================
// STORAGE CONFIGURATION
// ==========================================

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (_req, file, callback) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const filename = `${randomUUID()}${extension}`;

    callback(null, filename);
  },
});

// ==========================================
// FILE FILTER
// ==========================================

const fileFilter: multer.Options["fileFilter"] = (
  _req,
  file,
  callback
) => {
  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  if (file.fieldname === "serviceFiles") {
    const validMime = allowedDocumentTypes.includes(
      file.mimetype
    );

    const validExtension =
      allowedDocumentExtensions.includes(extension);

    if (!validMime || !validExtension) {
      return callback(
        new AppError(
          "Only PDF, JPG, JPEG and PNG documents are allowed.",
          400
        )
      );
    }

    return callback(null, true);
  }

  if (file.fieldname === "voiceNote") {
    const validMime = allowedAudioTypes.includes(
      file.mimetype
    );

    const validExtension =
      allowedAudioExtensions.includes(extension);

    if (!validMime || !validExtension) {
      return callback(
        new AppError(
          "Invalid voice note format.",
          400
        )
      );
    }

    return callback(null, true);
  }

  return callback(
    new AppError("Unexpected file field.", 400)
  );
};

// ==========================================
// MULTER CONFIGURATION
// ==========================================

const upload = multer({
  storage,
  fileFilter,

  limits: {
    // Maximum 6 files:
    // 5 documents + 1 voice note
    files: 6,

    // Overall per-file maximum: 20 MB
    fileSize: 20 * 1024 * 1024,

    fields: 30,
  },
});

// ==========================================
// LEAD FILE UPLOAD MIDDLEWARE
// ==========================================

export const uploadLeadFiles = upload.fields([
  {
    name: "serviceFiles",
    maxCount: 5,
  },
  {
    name: "voiceNote",
    maxCount: 1,
  },
]);

// ==========================================
// FILE SIZE VALIDATION
// ==========================================

export function validateLeadFiles(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  try {
    const files = req.files as
      | {
          serviceFiles?: Express.Multer.File[];
          voiceNote?: Express.Multer.File[];
        }
      | undefined;

    const documents = files?.serviceFiles || [];
    const voiceNotes = files?.voiceNote || [];

    const documentLimit = 10 * 1024 * 1024;
    const voiceLimit = 20 * 1024 * 1024;

    // Validate document size
    for (const file of documents) {
      if (file.size > documentLimit) {
        throw new AppError(
          `${file.originalname} exceeds the 10 MB limit.`,
          400
        );
      }
    }

    // Validate voice note size
    for (const file of voiceNotes) {
      if (file.size > voiceLimit) {
        throw new AppError(
          "Voice note cannot exceed 20 MB.",
          400
        );
      }
    }

    next();
  } catch (error) {
    // Remove uploaded temporary files if validation fails
    const uploadedFiles = req.files as
      | {
          serviceFiles?: Express.Multer.File[];
          voiceNote?: Express.Multer.File[];
        }
      | undefined;

    const allFiles = [
      ...(uploadedFiles?.serviceFiles || []),
      ...(uploadedFiles?.voiceNote || []),
    ];

    for (const file of allFiles) {
      try {
        fs.unlinkSync(file.path);
      } catch {
        // Ignore cleanup errors
      }
    }

    next(error);
  }
}