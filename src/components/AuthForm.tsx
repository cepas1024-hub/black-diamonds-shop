import Link from "next/link";
import { login, register } from "@/lib/actions";

export default function AuthForm({
  mode,
  error,
  next,
}: {
  mode: "login" | "register";
  error?: string;
  next?: string;
}) {
  const isLogin = mode === "login";
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="panel panel-gold p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.png" alt="" className="mx-auto mb-2 h-24 w-24 object-contain" />
        <h1 className="section-title mb-6 text-2xl">{isLogin ? "Login" : "Create account"}</h1>
        {error && (
          <p className="mb-4 rounded-lg border border-red-400/50 bg-red-950/50 px-3 py-2 text-sm text-red-200">{error}</p>
        )}
        <form action={isLogin ? login : register} className="space-y-4">
          <input type="hidden" name="next" value={next ?? "/"} />
          {isLogin ? (
            <input className="input" name="identifier" placeholder="Username or email" required autoComplete="username" />
          ) : (
            <>
              <input className="input" name="username" placeholder="Username (Minecraft name)" required minLength={3} maxLength={16} autoComplete="username" />
              <input className="input" type="email" name="email" placeholder="Email" required autoComplete="email" />
            </>
          )}
          <input className="input" type="password" name="password" placeholder="Password" required minLength={isLogin ? 1 : 6} autoComplete={isLogin ? "current-password" : "new-password"} />
          <button className="btn-gold w-full" type="submit">{isLogin ? "Login" : "Sign up & get 50 pts"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-300">
          {isLogin ? "New here?" : "Already have an account?"}{" "}
          <Link href={isLogin ? "/register" : "/login"} className="font-bold text-cyan-300 hover:underline">
            {isLogin ? "Create an account" : "Login"}
          </Link>
        </p>
      </div>
    </div>
  );
}
