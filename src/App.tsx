import { useEffect, useState } from 'react';
import { AppScreen, BankingState } from './types/banking';
import {
  SESSION_KEY,
  loadBankingState,
  saveBankingState,
} from './data/seed';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { BankingApp } from './components/BankingApp';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1' ? 'app' : 'landing';
    } catch {
      return 'landing';
    }
  });

  const [bankingState, setBankingState] = useState<BankingState>(() => loadBankingState());

  useEffect(() => {
    saveBankingState(bankingState);
  }, [bankingState]);

  const handleLoginSuccess = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage error
    }
    setScreen('app');
    window.scrollTo(0, 0);
  };

  const handleSignOff = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage error
    }
    setScreen('landing');
    window.scrollTo(0, 0);
  };

  const handleBackHome = () => {
    setScreen('landing');
    window.scrollTo(0, 0);
  };

  if (screen === 'login') {
    return (
      <LoginPage
        onBackHome={handleBackHome}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  if (screen === 'app') {
    return (
      <BankingApp
        state={bankingState}
        onUpdateState={setBankingState}
        onBackHome={handleBackHome}
        onSignOff={handleSignOff}
      />
    );
  }

  return (
    <LandingPage
      onSignOn={() => {
        try {
          if (sessionStorage.getItem(SESSION_KEY) === '1') {
            setScreen('app');
            window.scrollTo(0, 0);
            return;
          }
        } catch {
          // Ignore storage error
        }
        setScreen('login');
        window.scrollTo(0, 0);
      }}
    />
  );
}
