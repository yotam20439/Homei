import "server-only";
import { cookies, headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEVICE_COOKIE, randomToken, signDevice } from "@/lib/device";
import { env } from "@/lib/env";

/** Email code on new devices. Off unless REQUIRE_EMAIL_CODE=true. */
export const emailCodeRequired = () => process.env.REQUIRE_EMAIL_CODE === "true";

/** Marks this browser as a trusted device (signed cookie + revocable row). */
export async function trustThisDevice(userId: string): Promise<void> {
  const deviceId = randomToken(18);
  const ua = (await headers()).get("user-agent")?.slice(0, 200) ?? null;
  await createAdminClient().from("trusted_devices").insert({ id: deviceId, user_id: userId, user_agent: ua });
  const { value, maxAge } = await signDevice(env.deviceSecret(), userId, deviceId);
  (await cookies()).set(DEVICE_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}
