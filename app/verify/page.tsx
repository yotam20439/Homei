import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { safeNext } from "@/lib/device";
import VerifyForm from "./VerifyForm";
import { emailCodeRequired } from "@/lib/trust";
import { displayLogin, isUsernameAccount } from "@/lib/username";
import { LogoLockup } from "@/components/Logo";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login");
  if (!emailCodeRequired()) redirect("/auth/relogin");
  const next = safeNext((await searchParams).next);
  return (
    <main className="auth">
      <LogoLockup size={36} />
      <h1 className="auth-title">אימות המכשיר</h1>
      {isUsernameAccount(user.email) && <p className="ok-box">משתמש מנהל: הקוד לא נשלח במייל. מצאו אותו ב-Vercel → Logs, בחיפוש "username account".</p>}
      <VerifyForm email={displayLogin(user.email)} next={next} />
      <form action="/auth/signout" method="post"><button className="link-btn">כניסה עם משתמש אחר</button></form>
    </main>
  );
}
