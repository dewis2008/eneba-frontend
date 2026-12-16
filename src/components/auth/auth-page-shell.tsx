import { Gamepad2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import "./auth-page.css";

export function AuthPageShell({ children, welcome }: { children: ReactNode; welcome: ReactNode }) {
  return (
    <div className="login-page">
      <header className="login-header">
        <Link href="/" className="login-brand" aria-label="Game Key Marketplace home">
          <span className="login-brand-icon"><Gamepad2 aria-hidden="true" /></span>
          <span>Game Key <small>Marketplace</small></span>
        </Link>
      </header>
      <div className="login-content">
        <p className="login-welcome">{welcome}</p>
        {children}
      </div>
      <footer className="login-footer">Copyright © {new Date().getFullYear()} Game Key Marketplace. All rights reserved.</footer>
    </div>
  );
}
