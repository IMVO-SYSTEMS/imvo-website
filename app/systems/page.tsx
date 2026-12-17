import { permanentRedirect } from "next/navigation";

type LegacySearch = Record<string, string | string[] | undefined>;

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<LegacySearch>;
}) {
  const url = new URL("https://systems.imvogroup.com/");
  for (const [key, value] of Object.entries((await searchParams) ?? {})) {
    if (Array.isArray(value)) {
      for (const item of value) url.searchParams.append(key, item);
    } else if (value !== undefined) {
      url.searchParams.set(key, value);
    }
  }
  permanentRedirect(url.toString());
}
