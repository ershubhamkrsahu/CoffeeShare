import { Brand } from "./Brand";

export function Header() {
  return <header className="site-header"><div className="header-inner"><Brand /><nav><a href="#features">Features</a><a href="#security">Security</a><a className="button compact" href="#share">Start sharing</a></nav></div></header>;
}
