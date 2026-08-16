// src/context/AuthContext.jsx

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/config";
import { getUserProfile } from "../firebase/auth";

// Create the context object — this is what components will "subscribe" to
const AuthContext = createContext();

// Custom hook so components can easily access auth state:
// const { currentUser, role } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}

// The Provider component wraps our whole app (in main.jsx) and supplies
// auth state to every component inside it
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null); // Firebase Auth user object
  const [role, setRole] = useState(null);                // "admin" or "student"
  const [loading, setLoading] = useState(true);           // true while checking auth state

  useEffect(() => {
    // onAuthStateChanged is a Firebase listener that fires:
    // - once when the app first loads (checking if a session already exists)
    // - again every time the user logs in or out
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is logged in — fetch their profile (including role) from Firestore
        setCurrentUser(user);
        try {
          const profile = await getUserProfile(user.uid);
          setRole(profile?.role || "student");
        } catch (err) {
          // If Firestore read fails (e.g. permissions issue), don't crash the app
          console.error("Failed to fetch user profile:", err);
          setRole("student");
        }
      } else {
        // User is logged out
        setCurrentUser(null);
        setRole(null);
      }
      setLoading(false); // done checking, safe to render the app now
    });

    // Cleanup: stop listening when this component unmounts
    return unsubscribe;
  }, []);

  // The value made available to any component using useAuth()
  console.log("AuthContext state:", { currentUser, role, loading });
  const value = {
    currentUser,
    role,
    isAdmin: role === "admin",
  };

  // Don't render the app until we know whether someone's logged in —
  // prevents a flash of "logged out" content before Firebase responds
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}