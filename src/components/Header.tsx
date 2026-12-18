import type { Theme } from "../types";
import { LogoIcon, MoonIcon, SunIcon } from "./Icons";

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const nextLabel = theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <a className="brand" href="./" aria-label="Keeper, inicio">
          <span className="brand__logo">
            <LogoIcon />
          </span>
          <span className="brand__name">Keeper</span>
        </a>
        <button type="button" className="icon-button" onClick={onToggleTheme} aria-label={nextLabel} title={nextLabel}>
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  );
}
