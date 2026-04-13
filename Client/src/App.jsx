import AppRoutes from "./routes/AppRoutes";
import ThemeToggle from "./components/ThemeToggle";
import styles from './App.module.css';

function App() {
  return (
    <div className={styles.app}>
      <div className={styles.header}>
        <ThemeToggle />
      </div>
      <main className={styles.mainContent}>
        <AppRoutes />
      </main>
    </div>
  );
}

export default App;