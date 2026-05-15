import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserByEmail, createUser } from "@/lib/users"; // must exist

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (email !== session.user.email) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    let user = await getUserByEmail(email);

    if (!user) {
      user = await createUser({
        email: session.user.email,
        name: session.user.name,
        image: session.user.image,
        googleId: session.user.id,
      });
    }

    return NextResponse.json(user);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch user data" },
      { status: 500 }
    );
  }
}
