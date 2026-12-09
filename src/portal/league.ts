import { listLeagues } from "./db";

/** The league the admin is looking at: the one in the address, else the first. */
export async function pickLeague(requested?: string) {
  const leagues = await listLeagues();
  const id = leagues.find((l) => l.id === requested)?.id ?? leagues[0]?.id;
  return { leagues, id };
}
