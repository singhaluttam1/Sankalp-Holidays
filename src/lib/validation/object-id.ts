import mongoose, { Types } from "mongoose";

/** Strictly parse a BSON ObjectId or a 24-character hexadecimal ObjectId string. */
export function parseObjectId(value: unknown): Types.ObjectId | null {
  if (value instanceof Types.ObjectId) {
    return value;
  }

  if (typeof value !== "string" || !mongoose.isObjectIdOrHexString(value)) {
    return null;
  }

  return new Types.ObjectId(value);
}

export function parseObjectIds(values: readonly unknown[]): Types.ObjectId[] {
  const parsed = values.map(parseObjectId);
  const valid = parsed.filter((value): value is Types.ObjectId => value !== null);
  const seen = new Set<string>();

  return valid.filter((value) => {
    const key = value.toHexString();
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}
