import AppRoutes from "./routes/AppRoutes";
import styles from './App.module.css';

function App() {
  return (
    <div className={styles.app}>
      <main className={styles.mainContent}>
        <AppRoutes />
      </main>
    </div>
  );
}

export default App;
