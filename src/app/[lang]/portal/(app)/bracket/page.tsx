import { redirect } from "next/navigation";

// The bracket is now the portal's first page; old links keep working.
export default async function OldBracket({ params }: { params: Promise<{ lang: string }> }) {
  redirect(`/${(await params).lang}/portal`);
}
