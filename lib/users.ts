// lib/users.ts
import clientPromise from "./mongodb";

export async function getUserByEmail(email: string) {
  const client = await clientPromise;
  const db = client.db(); // default DB from URI
  return db.collection("users").findOne({ email });
}

export async function createUser({
  email,
  name,
  image,
  googleId,
}: {
  email: string;
  name?: string | null;
  image?: string | null;
  googleId?: string | null;
}) {
  const client = await clientPromise;
  const db = client.db();
  const result = await db.collection("users").insertOne({
    email,
    name,
    image,
    googleId,
    createdAt: new Date(),
  });
  return await db.collection("users").findOne({ _id: result.insertedId });
}
