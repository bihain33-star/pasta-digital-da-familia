import { useState, useEffect } from "react";
import { SalesPage } from "./components/SalesPage";
import { WebApp } from "./components/WebApp";
import { CheckoutFunnel } from "./components/CheckoutFunnel";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function getRoute() {
  let path = window.location.pathname;
  if (BASE && path.startsWith(BASE)) {
    path = path.slice(BASE.length) || "/";
  }
  const params = new URLSearchParams(window.location.search);
  return {
    isApp: path === "/app" || path.startsWith("/app/"),
    isDemo: params.get("demo") === "1",
  };
}

export function App() {
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const onPop = () => setRoute(getRoute());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = (to: string) => {
    const normalized = to.startsWith("/") ? to : "/" + to;
    const full = BASE ? `${BASE}${normalized}` : normalized;
    window.history.pushState({}, "", full);
    setRoute(getRoute());
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  return (
    <>
      {route.isApp ? (
        <WebApp isDemo={route.isDemo} onNavigate={navigate} />
      ) : (
        <SalesPage onNavigate={navigate} />
      )}
      <CheckoutFunnel isApp={route.isApp} />
    </>
  );
}

export default App;
