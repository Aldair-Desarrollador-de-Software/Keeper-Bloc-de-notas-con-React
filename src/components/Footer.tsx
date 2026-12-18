import { GithubIcon } from "./Icons";

const REPO_URL = "https://github.com/Aldair-Desarrollador-de-Software/Block-Notas";

export function Footer() {
  return (
    <footer className="app-footer">
      <p>
        &copy; {new Date().getFullYear()} Keeper · Tus notas se guardan solo en este navegador.
      </p>
      <a href={REPO_URL} target="_blank" rel="noreferrer noopener" className="app-footer__link">
        <GithubIcon width={16} height={16} /> Código en GitHub
      </a>
    </footer>
  );
}
