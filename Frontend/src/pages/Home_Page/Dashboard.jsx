import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../style/Home_page/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState({
    username: "",
    balance: 0,
    transactions: []
  });

  const [showPayForm, setShowPayForm] = useState(false);
  const [payData, setPayData] = useState({
    accountId: "",
    amount: "",
    channel: "NetBanking",
    type: "send", // 'send' or 'ask'
    remarks: "",
    tags: "",
    city: "",
    country: ""
  });

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/login");

      try {
        const res = await fetch("http://localhost:3000/transactions/dashboard", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Failed to fetch dashboard");
        const data = await res.json();
        setDashboard(data);
      } catch (err) {
        console.error(err);
        alert("Failed to fetch dashboard. Please try again.");
      }
    };

    fetchDashboard();
  }, [navigate]);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // Handle form input changes
  const handleChange = (e) => {
    setPayData({ ...payData, [e.target.name]: e.target.value });
  };

  // Handle Pay/Ask submission
  const handlePaySubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    const payload = {
      accountId: payData.accountId,       // backend expects 'accountId'
      amount: Number(payData.amount),     // backend expects number
      type: payData.type,                 // backend expects 'type' ('send' or 'ask')
      currency: "INR",
      date: new Date(),
      channel: payData.channel,
      remarks: payData.remarks,
      tags: payData.tags ? payData.tags.split(",").map(tag => tag.trim()).filter(Boolean) : [],
      address: {
        city: payData.city,
        country: payData.country
      }
    };

    try {
      console.log("Sending payload:", payload); // debug
      const res = await fetch("http://localhost:3000/transactions/pay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        alert("Transaction successful!");
        setShowPayForm(false);
        // refresh transactions
        setDashboard(prev => ({
          ...prev,
          transactions: [data.senderTransaction, ...prev.transactions]
        }));
      } else {
        alert(data.error || "Transaction failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  return (
    <div className="dashboard-container">
      <header>
        <h1>Welcome to Bank of Cat's</h1>
        <h2>Hello, {dashboard.username}</h2>
      </header>

      <section className="balance-section">
        <p>Your balance:</p>
        <p className="balance">{dashboard.balance} INR</p>
      </section>

      <section className="transaction-history">
        <h2>Transaction History</h2>
        {dashboard.transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>TxnID</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Receiver</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.transactions.map(txn => (
                <tr key={txn._id}>
                  <td>{txn.txnId}</td>
                  <td>{txn.type}</td>
                  <td>{txn.amount}</td>
                  <td>{txn.status}</td>
                  <td>{new Date(txn.date).toLocaleString()}</td>
                  <td>{txn.accountId || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="actions">
        <button onClick={() => setShowPayForm(!showPayForm)}>Pay Now / Ask Money</button>
        <button onClick={handleLogout}>Logout</button>

        {showPayForm && (
          <form onSubmit={handlePaySubmit} className="pay-form">
            <input
              type="text"
              name="accountId"
              placeholder="Receiver Username"
              value={payData.accountId}
              onChange={handleChange}
              required
            />
            <input
              type="number"
              name="amount"
              placeholder="Amount"
              value={payData.amount}
              onChange={handleChange}
              required
            />
            <select name="channel" value={payData.channel} onChange={handleChange}>
              <option value="NetBanking">NetBanking</option>
              <option value="ATM">ATM</option>
              <option value="UPI">UPI</option>
            </select>
            <select name="type" value={payData.type} onChange={handleChange}>
              <option value="send">Send</option>
              <option value="ask">Ask</option>
            </select>
            <input
              type="text"
              name="remarks"
              placeholder="Remarks"
              value={payData.remarks}
              onChange={handleChange}
            />
            <input
              type="text"
              name="tags"
              placeholder="Tags (comma separated)"
              value={payData.tags}
              onChange={handleChange}
            />
            <input
              type="text"
              name="city"
              placeholder="City"
              value={payData.city}
              onChange={handleChange}
            />
            <input
              type="text"
              name="country"
              placeholder="Country"
              value={payData.country}
              onChange={handleChange}
            />
            <button type="submit">Submit</button>
          </form>
        )}
      </section>
    </div>
  );
}

export default Dashboard;