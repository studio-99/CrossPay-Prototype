import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useWallet } from "../hooks/useWallet";
import { Brand } from "./Brand";
import { Button } from "./ui";
import {
  primaryNavigation,
  type NavigationEntry,
  type NavigationGroup,
  type NavigationItem,
} from "./navigationConfig";

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function moveMenuFocus(
  event: KeyboardEvent<HTMLElement>,
  panel: HTMLElement | null,
) {
  if (!panel || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
    return;
  const items = [
    ...panel.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
    ),
  ];
  if (!items.length) return;
  const current = items.indexOf(document.activeElement as HTMLElement);
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? items.length - 1
        : event.key === "ArrowDown"
          ? (current + 1 + items.length) % items.length
          : current <= 0
            ? items.length - 1
            : current - 1;
  event.preventDefault();
  items[next].focus();
}

function NavigationDropdown({
  entry,
  active,
  open,
  triggerRef,
  panelRef,
  onToggle,
  onOpen,
  onHover,
  onClose,
  onSelect,
}: {
  entry: NavigationEntry;
  active: boolean;
  open: boolean;
  triggerRef: (node: HTMLButtonElement | null) => void;
  panelRef: (node: HTMLDivElement | null) => void;
  onToggle: () => void;
  onOpen: () => void;
  onHover: () => void;
  onClose: () => void;
  onSelect: () => void;
}) {
  const panelId = `navigation-panel-${entry.id}`;
  return (
    <li
      className={`nav-entry nav-entry-${entry.id}${entry.hideAtTablet ? " nav-entry-tablet-hidden" : ""}`}
      onMouseEnter={() => {
        if (window.matchMedia("(hover: hover)").matches) onHover();
      }}
      onMouseLeave={onClose}
    >
      <button
        ref={triggerRef}
        className={`nav-trigger${active ? " is-active" : ""}`}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            onOpen();
          }
        }}
      >
        {entry.label}
        <svg className="nav-chevron" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4.5 3 3 3-3" />
        </svg>
      </button>
      {open && (
        <div
          ref={panelRef}
          id={panelId}
          className="nav-dropdown"
          role="menu"
          aria-label={`${entry.label} destinations`}
          onKeyDown={(event) => moveMenuFocus(event, event.currentTarget)}
        >
          {entry.groups?.map((group: NavigationGroup) => (
            <div
              className="nav-menu-group"
              role="group"
              aria-label={group.label}
              key={group.label}
            >
              <div className="nav-menu-group-label">{group.label}</div>
              {group.items.map((item: NavigationItem) =>
                item.to ? (
                  <NavLink
                    key={item.id}
                    role="menuitem"
                    tabIndex={0}
                    to={item.to}
                    className="nav-menu-item"
                    onClick={onSelect}
                  >
                    <span className="nav-menu-item-copy">
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>
                    {item.comingSoon && (
                      <span className="nav-soon-badge">Soon</span>
                    )}
                  </NavLink>
                ) : (
                  <button
                    key={item.id}
                    role="menuitem"
                    className="nav-menu-item nav-menu-item-disabled"
                    type="button"
                    disabled
                    aria-disabled="true"
                  >
                    <span className="nav-menu-item-copy">
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>
                    <span className="nav-soon-badge">Coming soon</span>
                  </button>
                ),
              )}
            </div>
          ))}
          {entry.id === "more" && <NetworkContext />}
        </div>
      )}
    </li>
  );
}

function NetworkContext() {
  const wallet = useWallet();
  const label = !wallet.isConnected
    ? "Sepolia testnet"
    : wallet.isSupportedNetwork
      ? "Sepolia"
      : "Wrong network";
  const detail = !wallet.isConnected
    ? "CrossPay demo network"
    : wallet.isSupportedNetwork
      ? `Connected · chain ${wallet.chainId}`
      : "Switch to Sepolia to send";
  return (
    <div
      className={`nav-network-context${wallet.isConnected && !wallet.isSupportedNetwork ? " is-warning" : ""}`}
    >
      <span className="nav-network-dot" />
      <span>
        <strong>{label}</strong>
        <small>{detail}</small>
      </span>
    </div>
  );
}

export function Header() {
  const { authenticated, logout } = useAuth();
  const wallet = useWallet();
  const navigate = useNavigate();
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const focusPanelOnOpen = useRef(false);
  const [openPanel, setOpenPanel] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    if (!openPanel || !focusPanelOnOpen.current) return;
    focusPanelOnOpen.current = false;
    panelRefs.current[openPanel]
      ?.querySelector<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
      )
      ?.focus();
  }, [openPanel]);

  useEffect(() => {
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpenPanel(null);
        setMobileOpen(false);
      }
    };
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || (!openPanel && !mobileOpen)) return;
      event.preventDefault();
      const focusTarget = mobileOpen
        ? menuToggleRef.current
        : openPanel === "account"
          ? triggerRefs.current.account
          : openPanel
            ? triggerRefs.current[openPanel]
            : menuToggleRef.current;
      setOpenPanel(null);
      setMobileOpen(false);
      requestAnimationFrame(() => focusTarget?.focus());
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openPanel, mobileOpen]);

  useEffect(() => {
    if (mobileOpen)
      headerRef.current
        ?.querySelector<HTMLElement>(
          ".primary-navigation a, .primary-navigation button",
        )
        ?.focus();
  }, [mobileOpen]);

  function openMenu(id: string, moveFocus = true) {
    focusPanelOnOpen.current = moveFocus;
    setOpenPanel(id);
  }

  function toggleMenu(id: string) {
    if (openPanel !== id) {
      openMenu(id);
      return;
    }
    if (!focusPanelOnOpen.current) {
      focusPanelOnOpen.current = true;
      panelRefs.current[id]
        ?.querySelector<HTMLElement>(
          '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
        )
        ?.focus();
      return;
    }
    setOpenPanel(null);
  }

  async function copyAddress() {
    if (!wallet.address) return;
    try {
      await navigator.clipboard.writeText(wallet.address);
      setCopyStatus("Address copied");
    } catch {
      setCopyStatus("Could not copy address");
    }
    window.setTimeout(() => setCopyStatus(""), 1800);
  }

  const walletState = wallet.isConnecting
    ? "connecting"
    : !wallet.isConnected
      ? "disconnected"
      : wallet.isSupportedNetwork
        ? "connected"
        : "wrong-network";
  const walletStatusLabel =
    walletState === "connecting"
      ? "Connecting"
      : walletState === "disconnected"
        ? "Disconnected"
        : walletState === "wrong-network"
          ? "Wrong network"
          : "Sepolia";

  return (
    <header className="site-header" ref={headerRef}>
      <div className="header-inner">
        <Brand />
        <nav
          id="primary-navigation"
          className={`primary-navigation${mobileOpen ? " is-mobile-open" : ""}`}
          aria-label="Primary navigation"
        >
          <ul className="primary-nav">
            {primaryNavigation.map((entry) => {
              const active =
                entry.id === "payments"
                  ? location.pathname.startsWith("/send") ||
                    location.pathname.startsWith("/receive")
                  : false;
              if (entry.to)
                return (
                  <li className="nav-entry" key={entry.id}>
                    <NavLink
                      to={entry.to}
                      end={entry.to === "/"}
                      className={({ isActive }) =>
                        `nav-link${isActive ? " is-active" : ""}`
                      }
                      onClick={() => setMobileOpen(false)}
                    >
                      {entry.label}
                    </NavLink>
                  </li>
                );
              return (
                <NavigationDropdown
                  key={entry.id}
                  entry={entry}
                  active={active}
                  open={openPanel === entry.id}
                  triggerRef={(node) => {
                    triggerRefs.current[entry.id] = node;
                  }}
                  panelRef={(node) => {
                    panelRefs.current[entry.id] = node;
                  }}
                  onToggle={() => toggleMenu(entry.id)}
                  onOpen={() => openMenu(entry.id)}
                  onHover={() => openMenu(entry.id, false)}
                  onClose={() =>
                    setOpenPanel((current) =>
                      current === entry.id ? null : current,
                    )
                  }
                  onSelect={() => {
                    setOpenPanel(null);
                    setMobileOpen(false);
                  }}
                />
              );
            })}
            <li className="mobile-auth-entry">
              {authenticated ? (
                <NavLink
                  to="/dashboard"
                  className="nav-link"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </NavLink>
              ) : (
                <NavLink
                  to="/login"
                  className="nav-link"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign in
                </NavLink>
              )}
            </li>
          </ul>
        </nav>
        <div className="header-actions">
          <span
            className={`wallet-status wallet-status-${walletState}`}
            role="status"
            aria-live="polite"
            aria-label={walletStatusLabel}
          >
            <i /> <span>{walletStatusLabel}</span>
          </span>
          {wallet.isConnected && wallet.address ? (
            <div className="wallet-control">
              <button
                ref={(node) => {
                  triggerRefs.current.account = node;
                }}
                className="account-trigger"
                type="button"
                aria-haspopup="menu"
                aria-expanded={openPanel === "account"}
                aria-controls={
                  openPanel === "account" ? "wallet-account-panel" : undefined
                }
                onClick={() =>
                  openPanel === "account"
                    ? setOpenPanel(null)
                    : openMenu("account")
                }
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    openMenu("account");
                  }
                }}
              >
                <span className="account-trigger-address">
                  {shortAddress(wallet.address)}
                </span>
                <svg
                  className="nav-chevron"
                  viewBox="0 0 12 12"
                  aria-hidden="true"
                >
                  <path d="m3 4.5 3 3 3-3" />
                </svg>
              </button>
              {openPanel === "account" && (
                <div
                  ref={(node) => {
                    panelRefs.current.account = node;
                  }}
                  id="wallet-account-panel"
                  className="nav-dropdown wallet-account-panel"
                  role="menu"
                  aria-label="Wallet account"
                  onKeyDown={(event) =>
                    moveMenuFocus(event, event.currentTarget)
                  }
                >
                  <div className="wallet-menu-heading">
                    <span
                      className={`wallet-menu-mark wallet-menu-mark-${walletState}`}
                    />
                    <div>
                      <strong>
                        {wallet.isSupportedNetwork
                          ? "Wallet connected"
                          : "Wrong network"}
                      </strong>
                      <small>
                        {wallet.isSupportedNetwork
                          ? "Sepolia testnet"
                          : "Switch to Sepolia to send"}
                      </small>
                    </div>
                  </div>
                  <div className="wallet-address-block">
                    <span>CONNECTED ADDRESS</span>
                    <code>{shortAddress(wallet.address)}</code>
                  </div>
                  <button
                    role="menuitem"
                    tabIndex={0}
                    className="wallet-menu-action"
                    type="button"
                    onClick={() => void copyAddress()}
                  >
                    <span>Copy address</span>
                    <small>{copyStatus || "Copy to clipboard"}</small>
                  </button>
                  <span className="sr-only" role="status" aria-live="polite">
                    {copyStatus}
                  </span>
                  {wallet.isConnected && !wallet.isSupportedNetwork && (
                    <button
                      role="menuitem"
                      tabIndex={0}
                      className="wallet-menu-action"
                      type="button"
                      onClick={() => wallet.switchToTestnet()}
                    >
                      Switch to Sepolia
                    </button>
                  )}
                  <button
                    role="menuitem"
                    tabIndex={0}
                    className="wallet-menu-action wallet-menu-disconnect"
                    type="button"
                    disabled={wallet.isDisconnecting}
                    onClick={() => {
                      wallet.disconnect();
                      setOpenPanel(null);
                    }}
                  >
                    {wallet.isDisconnecting
                      ? "Disconnecting…"
                      : "Disconnect wallet"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Button
              className="connect-wallet-button"
              size="small"
              disabled={wallet.isConnecting}
              onClick={() => {
                setOpenPanel(null);
                void wallet.connect();
              }}
            >
              {wallet.isConnecting ? "Connecting…" : "Connect wallet"}
            </Button>
          )}
          {authenticated ? (
            <>
              <Link
                to="/dashboard"
                className="login-link header-dashboard-link"
              >
                My account
              </Link>
              <button
                className="header-logout"
                type="button"
                onClick={() => {
                  logout();
                  navigate("/", { replace: true });
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <Link to="/login" className="login-link header-login-link">
              Log in
            </Link>
          )}
          <button
            ref={menuToggleRef}
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="primary-navigation"
            onClick={() => {
              setOpenPanel(null);
              setMobileOpen((open) => !open);
            }}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
