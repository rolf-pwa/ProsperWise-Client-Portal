import React, { useState, useEffect } from "react";
import { LoginScreen } from "./components/LoginScreen";
import { DashboardScreen } from "./components/DashboardScreen";
import { WealthCommandCenter } from "./components/WealthCommandCenter";
import { AdvisorDashboard } from "./components/AdvisorDashboard";
import { initAuth, logout } from "./lib/gworkspaceAuth";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("rolf@prosperwise.ca");
  const [activeWorkspace, setActiveWorkspace] = useState<"tier1_2" | "tier3" | "advisor">("advisor");

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setUserEmail(user.email || "rolf@prosperwise.ca");
        setIsLoggedIn(true);
      },
      () => {
        // Keep simulated login or state as is if not initialized by Google Auth
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLoginSuccess = (email: string) => {
    setUserEmail(email);
    setIsLoggedIn(true);
    // LAND ON ADVISOR COMMAND HUB BY DEFAULT
    setActiveWorkspace("advisor");
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error("Logout error", e);
    }
    setIsLoggedIn(false);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF9] text-stone-800 selection:bg-brand-gold/30 selection:text-stone-850">
      {isLoggedIn ? (
        activeWorkspace === "advisor" ? (
          <AdvisorDashboard 
            userEmail={userEmail} 
            onLogout={handleLogout} 
            onSwitchToClientWorkspace={() => setActiveWorkspace("tier1_2")} 
          />
        ) : activeWorkspace === "tier1_2" ? (
          <WealthCommandCenter 
            userEmail={userEmail} 
            onLogout={handleLogout} 
            onBackToTier3={() => setActiveWorkspace("tier3")} 
            onGoToAdvisor={() => setActiveWorkspace("advisor")}
          />
        ) : (
          <DashboardScreen 
            userEmail={userEmail} 
            onLogout={handleLogout} 
            onExplorePremium={() => setActiveWorkspace("tier1_2")} 
            onGoToAdvisor={() => setActiveWorkspace("advisor")}
          />
        )
      ) : (
        <LoginScreen onLoginSuccess={handleLoginSuccess} defaultEmail={userEmail} />
      )}
    </div>
  );
}
