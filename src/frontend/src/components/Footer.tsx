import { CalendarDays } from "lucide-react";
import { SiGithub, SiLinkedin, SiX } from "react-icons/si";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer
      className="w-full text-white"
      style={{ backgroundColor: "oklch(var(--footer-bg))" }}
    >
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                <CalendarDays className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl">
                Event<span className="text-primary">Sync</span>
              </span>
            </div>
            <p className="text-sm text-white/60 leading-relaxed">
              Your all-in-one platform for hosting and managing professional
              events with QR ticket management.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-white/80 mb-3">
              Navigation
            </h4>
            <ul className="space-y-2">
              {["Home", "Schedule", "Speakers", "Register", "Tickets"].map(
                (item) => (
                  <li key={item}>
                    <a
                      href={item === "Home" ? "/" : `/#${item.toLowerCase()}`}
                      className="text-sm text-white/60 hover:text-white transition-colors"
                    >
                      {item}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-white/80 mb-3">
              Connect
            </h4>
            <div className="flex gap-3">
              {[
                { Icon: SiGithub, label: "GitHub" },
                { Icon: SiX, label: "X (Twitter)" },
                { Icon: SiLinkedin, label: "LinkedIn" },
              ].map(({ Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-white/50">
            &copy; {currentYear} EventSync. All rights reserved.
          </p>
          <p className="text-sm text-white/50">
            Built with &hearts; using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
