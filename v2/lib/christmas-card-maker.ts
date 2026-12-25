import { randomUUID } from "node:crypto";
import type { Document } from "mongodb";
import { v2 as cloudinary } from "cloudinary";
import { getCollection } from "@/lib/mongodb";

export type ChristmasCardMakerSettings = {
  hdPriceNgn: number;
  freeWidth: number;
  freeHeight: number;
  freeQuality: number;
  messageMaxLength: number;
  updatedAt: string;
};

export type ChristmasCardDraft = {
  id: string;
  recipient: string;
  message: string;
  sender: string;
  photoUrl: string;
  photoUrls?: string[];
  createdAt: Date;
  expiresAt: Date;
};

export type ChristmasCardPayment = Document & {
  reference: string;
  draftId: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  amount: number;
  currency: "NGN";
  email: string;
  createdAt: Date;
  paidAt?: Date;
};

const defaultSettings: ChristmasCardMakerSettings = {
  hdPriceNgn: 1000,
  freeWidth: 1080,
  freeHeight: 1350,
  freeQuality: 45,
  messageMaxLength: 240,
  updatedAt: new Date().toISOString(),
};

export async function getCardMakerSettingsCollection() {
  const collection = await getCollection<ChristmasCardMakerSettings & Document>("christmas_card_maker_settings");
  await collection.updateOne(
    { _id: "singleton" } as never,
    { $setOnInsert: defaultSettings } as never,
    { upsert: true },
  );
  return collection;
}

export async function getCardMakerSettings(): Promise<ChristmasCardMakerSettings> {
  const collection = await getCardMakerSettingsCollection();
  const record = await collection.findOne({ _id: "singleton" } as never);
  // Move settings saved by the original 540 × 675 defaults to the current free export size.
  if (record?.freeWidth === 540 && record?.freeHeight === 675) {
    await collection.updateOne(
      { _id: "singleton" } as never,
      { $set: { freeWidth: 1080, freeHeight: 1350 } } as never,
    );
    record.freeWidth = 1080;
    record.freeHeight = 1350;
  }
  return { ...defaultSettings, ...(record || {}), updatedAt: record?.updatedAt || defaultSettings.updatedAt };
}

export async function updateCardMakerSettings(input: Partial<ChristmasCardMakerSettings>) {
  const next: ChristmasCardMakerSettings = {
    hdPriceNgn: clampNumber(input.hdPriceNgn, 1000, 100, 500000),
    freeWidth: clampNumber(input.freeWidth, 1080, 320, 1080),
    freeHeight: clampNumber(input.freeHeight, 1350, 400, 1350),
    freeQuality: clampNumber(input.freeQuality, 45, 15, 80),
    messageMaxLength: 240,
    updatedAt: new Date().toISOString(),
  };
  const collection = await getCardMakerSettingsCollection();
  await collection.updateOne({ _id: "singleton" } as never, { $set: next } as never);
  return next;
}

function clampNumber(value: unknown, fallback: number, min: number, max: number) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, Math.round(number))) : fallback;
}

export async function getChristmasCardDrafts() {
  const collection = await getCollection<ChristmasCardDraft & Document>("christmas_card_drafts");
  await collection.createIndex({ id: 1 }, { unique: true });
  return collection;
}

export async function cleanupExpiredChristmasCardDrafts() {
  const collection = await getChristmasCardDrafts();
  const expired = await collection.find({ expiresAt: { $lte: new Date() } }).limit(100).toArray();
  if (!expired.length) return;
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    await Promise.allSettled(expired.flatMap((draft) => [...new Set([draft.photoUrl, ...(draft.photoUrls || [])])].map(async (url) => {
      if (!url) return;
      const uploadedPath = url.split("/image/upload/")[1];
      const publicId = uploadedPath?.replace(/^v\d+\//, "").replace(/\.[a-z0-9]+$/i, "");
      if (publicId?.startsWith("iyanu-publication/christmas-card-uploads/")) {
        await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
      }
    })));
  }
  await collection.deleteMany({ id: { $in: expired.map((draft) => draft.id) } });
}

export async function createChristmasCardDraft(input: Omit<ChristmasCardDraft, "id" | "createdAt" | "expiresAt">) {
  await cleanupExpiredChristmasCardDrafts();
  const collection = await getChristmasCardDrafts();
  const draft: ChristmasCardDraft = {
    ...input,
    id: randomUUID(),
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  };
  await collection.insertOne(draft as ChristmasCardDraft & Document);
  return draft;
}

export async function updateChristmasCardDraft(id: string, input: Omit<ChristmasCardDraft, "id" | "createdAt" | "expiresAt">) {
  const collection = await getChristmasCardDrafts();
  const updated = await collection.findOneAndUpdate(
    { id, expiresAt: { $gt: new Date() } },
    { $set: { ...input, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } },
    { returnDocument: "after" },
  );
  return updated;
}

export async function getChristmasCardPayments() {
  const collection = await getCollection<ChristmasCardPayment>("christmas_card_payments");
  await collection.createIndex({ reference: 1 }, { unique: true });
  await collection.createIndex({ status: 1, createdAt: -1 });
  return collection;
}
