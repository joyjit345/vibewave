
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [serverStatus, setServerStatus] = useState("Checking...");

  useEffect(() => {
    fetch("http://localhost:5000/api/health")
      .then((response) => response.json())
      .then((data) => {
        setServerStatus(data.status);
      })
      .catch(() => {
        setServerStatus("Backend connection failed");
      });
  }, []);

  return (
    <div className="app">
      <h1>♫ VibeWave</h1>

      <h2>Discover music. Discover yourself.</h2>

      <p>
        Your music journey starts here.
      </p>

      <div className="status">
        Backend: {serverStatus}
      </div>
    </div>
  );
}

export default App;
