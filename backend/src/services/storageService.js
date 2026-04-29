const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

/**
 * AWS SDK v3 S3 client.
 * Falls back to local disk storage if AWS env vars are not set.
 */
const isAwsConfigured = !!(
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_SECRET_ACCESS_KEY &&
  process.env.AWS_S3_BUCKET
);

let s3Client;
if (isAwsConfigured) {
  s3Client = new S3Client({
    region: process.env.AWS_REGION || 'ap-south-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
}

/**
 * Uploads a file to AWS S3 (or saves locally if AWS is not configured).
 *
 * @param {Object} file       - Multer file object (has .buffer, .originalname, .mimetype)
 * @param {string} prefix     - S3 folder path e.g. 'tenants/uuid/videos'
 * @returns {Promise<string>} - Public URL (S3) or local URL (/uploads/...)
 */
const uploadToS3 = async (file, prefix = 'uploads') => {
  const ext = path.extname(file.originalname) || '';
  const filename = `${uuidv4()}${ext}`;
  const key = `${prefix}/${filename}`;

  if (isAwsConfigured) {
    // Determine ACL: videos stay private (accessed via signed URL), images/PDFs can be public
    const isPrivate = file.mimetype.startsWith('video/');

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      // Only set public ACL for non-video files
      ...(isPrivate ? {} : { ACL: 'public-read' }),
    });

    await s3Client.send(command);

    // Return public URL for public files; return the key for private files
    // (private files should use getSignedVideoUrl before serving to client)
    if (isPrivate) {
      return key; // Store only the S3 key for private videos
    }
    return `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION || 'ap-south-1'}.amazonaws.com/${key}`;
  }

  // ---- Local storage fallback (development) ----
  const uploadDir = path.join(__dirname, '..', '..', 'uploads', prefix);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const localPath = path.join(uploadDir, filename);
  fs.writeFileSync(localPath, file.buffer);

  return `/uploads/${prefix}/${filename}`;
};

/**
 * Generates a pre-signed URL for a private S3 video.
 * Expires after `expiresInSeconds` (default 2 hours).
 *
 * Call this just before sending the lesson URL to the client —
 * never store the signed URL in the DB.
 *
 * @param {string} s3Key            - The S3 object key returned by uploadToS3
 * @param {number} expiresInSeconds - URL validity window (default: 7200 = 2h)
 * @returns {Promise<string>}       - Signed URL
 */
const getSignedVideoUrl = async (s3Key, expiresInSeconds = 7200) => {
  if (!isAwsConfigured) {
    // In local dev just return the key as-is (it's already a usable /uploads/ path)
    return s3Key;
  }

  const command = new GetObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET,
    Key: s3Key,
  });

  return getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
};

/**
 * Deletes an object from S3 by its key.
 *
 * @param {string} s3Key - The S3 object key to delete
 */
const deleteFromS3 = async (s3Key) => {
  if (!isAwsConfigured || !s3Key) return;

  const command = new DeleteObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET,
    Key: s3Key,
  });

  await s3Client.send(command);
};

module.exports = { uploadToS3, getSignedVideoUrl, deleteFromS3 };
