import { useState, useEffect } from "react";

export default function WebhookDashboard() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const response = await fetch("/api/history");
      const data = await response.json();
      setMessages(data);
      setLoading(false);

      const cleanedMessages = data.map((item) => {
        const notification =
          item.notificationItems?.[0]?.NotificationRequestItem;

        return {
          timestamp: item.timestamp,
          eventCode: notification?.eventCode || "UNKNOWN",
          pspReference: notification?.pspReference || "N/A",
          success: notification?.success === "true",
          amount: notification?.amount?.value || 0,
        };
      });

      // 2. Set your state with the clean data
      setMessages(cleanedMessages);
      setLoading(false);

      // 3. Log a specific event code to verify
      console.log("First Event Code:", cleanedMessages[0]?.eventCode);
    } catch (error) {
      console.error("Failed to sync with webhook cache:", error);
      setLoading(false);
    }

    //   console.log(
    //     "Webhook cache synced. Current count:",
    //     data.length,
    //     JSON.stringify(data, null, 2),
    //   );

    //   const eventCode = JSON.stringify(data, null, 2);

    //   console.log("this is the variable data", eventCode);
    // }
    //   catch (error) {
    //   console.error("Failed to sync with webhook cache:", error);
    // }
  };

  useEffect(() => {
    // Initial fetch
    fetchHistory();

    // Poll every 3 seconds to keep the "Last 10" fresh
    const interval = setInterval(fetchHistory, 3000);

    return () => clearInterval(interval); // Cleanup on close
  }, []);

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2>Live Webhook Feed (Last 10)</h2>
      {loading ? (
        <p>Connecting to cache...</p>
      ) : (
        <ul>
          {messages.map((msg, index) => (
            <li
              key={index}
              style={{ marginBottom: "10px", borderBottom: "1px solid #eee" }}
            >
              <strong>{new Date(msg.timestamp).toLocaleTimeString()}</strong>
              <pre style={{ background: "#f4f4f4", padding: "10px" }}>
                {JSON.stringify(msg, null, 2)}
              </pre>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
