import React, { useState, useEffect } from 'react';
import './App.css';
import { Plus, DollarSign, Calendar, AlertCircle, Moon, Sun, Download, TrendingUp, PieChart } from 'lucide-react';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState([]);
  const [bills, setBills] = useState([]);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddBill, setShowAddBill] = useState(false);
  const [showSetIncome, setShowSetIncome] = useState(false);
  const [newExpense, setNewExpense] = useState({ category: 'Food', amount: '', date: new Date().toISOString().split('T')[0], note: '' });
  const [newBill, setNewBill] = useState({ type: 'Rent', amount: '', dueDate: new Date().toISOString().split('T')[0] });

  // Load data from localStorage when app starts
  useEffect(() => {
    const savedIncome = localStorage.getItem('financeTracker_income');
    const savedExpenses = localStorage.getItem('financeTracker_expenses');
    const savedBills = localStorage.getItem('financeTracker_bills');
    
    if (savedIncome) setIncome(parseFloat(savedIncome));
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
    if (savedBills) setBills(JSON.parse(savedBills));
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('financeTracker_income', income.toString());
  }, [income]);

  useEffect(() => {
    localStorage.setItem('financeTracker_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('financeTracker_bills', JSON.stringify(bills));
  }, [bills]);

  const categories = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Bills', 'Other'];
  const billTypes = ['Internet', 'Electricity', 'Water', 'Rent', 'Phone', 'Insurance', 'Other'];

  // Calculate totals separately
  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  const totalPaidBills = bills
    .filter(bill => bill.status === 'Paid')
    .reduce((sum, bill) => sum + parseFloat(bill.amount || 0), 0);
  
  const totalSpent = totalExpenses + totalPaidBills;
  const remaining = income - totalSpent;

  const getUpcomingBills = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    return bills.filter(bill => {
      if (bill.status === 'Paid') return false;
      const dueDate = new Date(bill.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate >= today && dueDate <= nextWeek;
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  };

  const getOverdueBills = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return bills.filter(bill => {
      if (bill.status === 'Paid') return false;
      const dueDate = new Date(bill.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate < today;
    });
  };

  const getCategoryTotals = () => {
    const totals = {};
    expenses.forEach(exp => {
      totals[exp.category] = (totals[exp.category] || 0) + parseFloat(exp.amount || 0);
    });
    return totals;
  };

  const addExpense = () => {
    if (!newExpense.amount || isNaN(newExpense.amount) || parseFloat(newExpense.amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    
    const expense = {
      id: Date.now(),
      category: newExpense.category,
      amount: parseFloat(newExpense.amount).toFixed(2),
      date: newExpense.date,
      note: newExpense.note
    };
    
    setExpenses([...expenses, expense]);
    setNewExpense({ category: 'Food', amount: '', date: new Date().toISOString().split('T')[0], note: '' });
    setShowAddExpense(false);
  };

  const addBill = () => {
    if (!newBill.amount || isNaN(newBill.amount) || parseFloat(newBill.amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    
    const bill = {
      id: Date.now(),
      type: newBill.type,
      amount: parseFloat(newBill.amount).toFixed(2),
      dueDate: newBill.dueDate,
      status: 'Unpaid'
    };
    
    setBills([...bills, bill]);
    setNewBill({ type: 'Rent', amount: '', dueDate: new Date().toISOString().split('T')[0] });
    setShowAddBill(false);
  };

  const toggleBillStatus = (id) => {
    setBills(bills.map(bill => 
      bill.id === id ? { ...bill, status: bill.status === 'Paid' ? 'Unpaid' : 'Paid' } : bill
    ));
  };

  const deleteExpense = (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      setExpenses(expenses.filter(exp => exp.id !== id));
    }
  };

  const deleteBill = (id) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      setBills(bills.filter(bill => bill.id !== id));
    }
  };

  const exportData = () => {
    const data = {
      income,
      expenses,
      bills,
      totalExpenses,
      totalPaidBills,
      totalSpent,
      remaining,
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `finance-tracker-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear ALL data? This cannot be undone!')) {
      setIncome(0);
      setExpenses([]);
      setBills([]);
      localStorage.removeItem('financeTracker_income');
      localStorage.removeItem('financeTracker_expenses');
      localStorage.removeItem('financeTracker_bills');
    }
  };

  const getAIAdvice = () => {
    const totalItems = expenses.length + bills.filter(b => b.status === 'Paid').length;
    if (totalItems === 0) return "Start tracking your expenses to get personalized insights!";
    
    const categoryTotals = getCategoryTotals();
    const maxCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
    
    if (!maxCategory) return "Start tracking your expenses to get personalized insights!";
    
    const percentage = (maxCategory[1] / totalSpent * 100).toFixed(0);
    
    if (percentage > 40) {
      return `🤖 You spent ${percentage}% of your budget on ${maxCategory[0]} this month. Consider setting a limit!`;
    } else if (remaining < income * 0.2 && income > 0) {
      return `⚠️ You're running low on funds! ${((remaining / income) * 100).toFixed(0)}% of your income remaining.`;
    } else if (remaining > income * 0.5 && income > 0) {
      return `✨ Great job! You've saved ${((remaining / income) * 100).toFixed(0)}% of your income this month.`;
    }
    return `💡 Your spending looks balanced. Keep it up!`;
  };

  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: darkMode ? '#1f2937' : '#f9fafb',
      color: darkMode ? '#f9fafb' : '#111827',
      minHeight: '100vh'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '20px 0',
      borderBottom: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
      backgroundColor: darkMode ? '#111827' : 'white'
    },
    nav: {
      display: 'flex',
      gap: '20px',
      margin: '20px 0',
      padding: '10px 0',
      borderBottom: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
      backgroundColor: darkMode ? '#111827' : 'white'
    },
    navButton: {
      padding: '10px 20px',
      background: 'none',
      border: 'none',
      borderBottom: '2px solid transparent',
      fontSize: '16px',
      cursor: 'pointer',
      color: darkMode ? '#9ca3af' : '#6b7280'
    },
    navButtonActive: {
      color: '#3b82f6',
      borderBottomColor: '#3b82f6'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '20px',
      margin: '30px 0'
    },
    card: {
      background: darkMode ? '#374151' : 'white',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      border: darkMode ? '1px solid #4b5563' : '1px solid #e5e7eb'
    },
    incomeText: { color: '#10b981', fontSize: '28px', fontWeight: 'bold' },
    spentText: { color: '#ef4444', fontSize: '28px', fontWeight: 'bold' },
    remainingText: { color: '#3b82f6', fontSize: '28px', fontWeight: 'bold' },
    button: {
      padding: '12px 24px',
      background: '#3b82f6',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      fontSize: '16px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    buttonSecondary: {
      background: '#8b5cf6'
    },
    buttonDanger: {
      background: '#ef4444'
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    },
    modal: {
      background: darkMode ? '#374151' : 'white',
      padding: '30px',
      borderRadius: '8px',
      width: '90%',
      maxWidth: '500px'
    },
    input: {
      width: '100%',
      padding: '10px',
      margin: '10px 0 20px 0',
      borderRadius: '6px',
      border: `1px solid ${darkMode ? '#4b5563' : '#d1d5db'}`,
      backgroundColor: darkMode ? '#1f2937' : 'white',
      color: darkMode ? '#f9fafb' : '#111827'
    },
    select: {
      width: '100%',
      padding: '10px',
      margin: '10px 0 20px 0',
      borderRadius: '6px',
      border: `1px solid ${darkMode ? '#4b5563' : '#d1d5db'}`,
      backgroundColor: darkMode ? '#1f2937' : 'white',
      color: darkMode ? '#f9fafb' : '#111827'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <DollarSign color="#3b82f6" size={28} />
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>FinanceTracker</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button 
            onClick={exportData}
            style={{ ...styles.button, padding: '8px 16px', fontSize: '14px' }}
            title="Export Data"
          >
            <Download size={16} /> Export
          </button>
          <button 
            onClick={clearAllData}
            style={{ ...styles.button, ...styles.buttonDanger, padding: '8px 16px', fontSize: '14px' }}
            title="Clear All Data"
          >
            Clear Data
          </button>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            style={{ padding: '8px', background: 'none', border: 'none', cursor: 'pointer' }}
            title="Toggle Dark Mode"
          >
            {darkMode ? <Sun color="#fbbf24" size={20} /> : <Moon color="#374151" size={20} />}
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav style={styles.nav}>
        {['dashboard', 'expenses', 'bills', 'summary'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.navButton,
              ...(activeTab === tab && styles.navButtonActive)
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      <main>
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div>
            {/* Stats Cards */}
            <div style={styles.statsGrid}>
              <div style={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h3 style={{ margin: '0 0 10px 0', color: darkMode ? '#d1d5db' : '#6b7280' }}>Monthly Income</h3>
                  <button 
                    onClick={() => setShowSetIncome(true)}
                    style={{ color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Edit
                  </button>
                </div>
                <p style={styles.incomeText}>${income.toFixed(2)}</p>
              </div>

              <div style={styles.card}>
                <h3 style={{ margin: '0 0 10px 0', color: darkMode ? '#d1d5db' : '#6b7280' }}>Total Spent</h3>
                <p style={styles.spentText}>${totalSpent.toFixed(2)}</p>
                <p style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280', marginTop: '5px' }}>
                  (Expenses: ${totalExpenses.toFixed(2)} + Paid Bills: ${totalPaidBills.toFixed(2)})
                </p>
              </div>

              <div style={styles.card}>
                <h3 style={{ margin: '0 0 10px 0', color: darkMode ? '#d1d5db' : '#6b7280' }}>Remaining</h3>
                <p style={{
                  ...styles.remainingText,
                  color: remaining >= 0 ? '#3b82f6' : '#ef4444'
                }}>
                  ${remaining.toFixed(2)}
                </p>
              </div>

              <div style={styles.card}>
                <h3 style={{ margin: '0 0 10px 0', color: darkMode ? '#d1d5db' : '#6b7280' }}>Upcoming Bills</h3>
                <p style={{ color: '#f97316', fontSize: '28px', fontWeight: 'bold' }}>{getUpcomingBills().length}</p>
              </div>
            </div>

            {/* AI Advice */}
            <div style={{
              background: darkMode ? 'linear-gradient(to right, #1e3a8a, #3730a3)' : 'linear-gradient(to right, #dbeafe, #ede9fe)',
              padding: '15px',
              borderRadius: '8px',
              margin: '20px 0',
              border: darkMode ? '1px solid #3730a3' : '1px solid #bfdbfe'
            }}>
              <p style={{ margin: 0, fontWeight: '500' }}>
                {getAIAdvice()}
              </p>
            </div>

            {/* Alerts */}
            {getOverdueBills().length > 0 && (
              <div style={{
                background: darkMode ? '#7f1d1d' : '#fee2e2',
                padding: '15px',
                borderRadius: '8px',
                margin: '20px 0',
                border: darkMode ? '1px solid #991b1b' : '1px solid #fecaca',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <AlertCircle color="#dc2626" size={20} />
                <div>
                  <p style={{ margin: 0, fontWeight: 'bold', color: darkMode ? '#fca5a5' : '#dc2626' }}>
                    Overdue Bills!
                  </p>
                  <p style={{ margin: '5px 0 0 0', color: darkMode ? '#fca5a5' : '#b91c1c' }}>
                    You have {getOverdueBills().length} overdue bill(s)
                  </p>
                </div>
              </div>
            )}

            {/* Upcoming Bills */}
            {getUpcomingBills().length > 0 && (
              <div style={styles.card}>
                <h3 style={{ margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '8px', color: darkMode ? '#d1d5db' : '#111827' }}>
                  <Calendar size={20} color="#3b82f6" />
                  Upcoming Bills (Next 7 Days)
                </h3>
                {getUpcomingBills().map(bill => {
                  const dueDate = new Date(bill.dueDate);
                  dueDate.setHours(0, 0, 0, 0);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <div key={bill.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '15px',
                      background: darkMode ? '#4b5563' : '#f9fafb',
                      borderRadius: '6px',
                      marginBottom: '10px'
                    }}>
                      <div>
                        <p style={{ margin: 0, fontWeight: 'bold', color: darkMode ? '#f9fafb' : '#111827' }}>{bill.type}</p>
                        <p style={{ margin: '5px 0 0 0', color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>
                          Due: {new Date(bill.dueDate).toLocaleDateString()} 
                          {daysUntil === 0 ? ' (Today!)' : daysUntil === 1 ? ' (Tomorrow)' : ` (in ${daysUntil} days)`}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, fontWeight: 'bold', fontSize: '18px', color: darkMode ? '#f9fafb' : '#111827' }}>
                          ${parseFloat(bill.amount).toFixed(2)}
                        </p>
                        <span style={{
                          fontSize: '12px',
                          background: daysUntil <= 3 ? '#fef3c7' : '#dbeafe',
                          color: daysUntil <= 3 ? '#92400e' : '#1e40af',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          marginTop: '5px',
                          display: 'inline-block'
                        }}>
                          {daysUntil === 0 ? 'Due Today!' : daysUntil <= 3 ? 'Due Soon' : 'Upcoming'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
              <button 
                onClick={() => setShowAddExpense(true)}
                style={styles.button}
              >
                <Plus size={20} />
                Add Expense
              </button>
              <button 
                onClick={() => setShowAddBill(true)}
                style={{ ...styles.button, ...styles.buttonSecondary }}
              >
                <Plus size={20} />
                Add Bill
              </button>
            </div>
          </div>
        )}

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: darkMode ? '#f9fafb' : '#111827' }}>All Expenses</h2>
              <button 
                onClick={() => setShowAddExpense(true)}
                style={{ ...styles.button, padding: '10px 20px' }}
              >
                <Plus size={18} /> Add Expense
              </button>
            </div>

            {expenses.length === 0 ? (
              <div style={{ ...styles.card, textAlign: 'center', padding: '40px' }}>
                <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>No expenses yet. Start tracking your spending!</p>
              </div>
            ) : (
              <div>
                {expenses.sort((a, b) => new Date(b.date) - new Date(a.date)).map(expense => (
                  <div key={expense.id} style={{
                    ...styles.card,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '10px'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <p style={{ margin: 0, fontWeight: 'bold', color: darkMode ? '#f9fafb' : '#111827' }}>
                          {expense.category}
                        </p>
                        <span style={{
                          fontSize: '12px',
                          background: darkMode ? '#4b5563' : '#f3f4f6',
                          color: darkMode ? '#9ca3af' : '#6b7280',
                          padding: '2px 8px',
                          borderRadius: '12px'
                        }}>
                          {new Date(expense.date).toLocaleDateString()}
                        </span>
                      </div>
                      {expense.note && (
                        <p style={{ margin: '5px 0 0 0', color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>
                          {expense.note}
                        </p>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <p style={{ margin: 0, fontWeight: 'bold', fontSize: '18px', color: '#ef4444' }}>
                        ${parseFloat(expense.amount).toFixed(2)}
                      </p>
                      <button 
                        onClick={() => deleteExpense(expense.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontSize: '20px'
                        }}
                        title="Delete Expense"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bills Tab */}
        {activeTab === 'bills' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: darkMode ? '#f9fafb' : '#111827' }}>All Bills</h2>
              <button 
                onClick={() => setShowAddBill(true)}
                style={{ ...styles.button, ...styles.buttonSecondary, padding: '10px 20px' }}
              >
                <Plus size={18} /> Add Bill
              </button>
            </div>

            {bills.length === 0 ? (
              <div style={{ ...styles.card, textAlign: 'center', padding: '40px' }}>
                <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>No bills registered yet.</p>
              </div>
            ) : (
              <div>
                {bills.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).map(bill => {
                  const dueDate = new Date(bill.dueDate);
                  dueDate.setHours(0, 0, 0, 0);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                  const isOverdue = daysUntil < 0 && bill.status === 'Unpaid';
                  
                  return (
                    <div key={bill.id} style={{
                      ...styles.card,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px',
                      border: isOverdue ? '2px solid #ef4444' : undefined
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <input
                          type="checkbox"
                          checked={bill.status === 'Paid'}
                          onChange={() => toggleBillStatus(bill.id)}
                          style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                        />
                        <div>
                          <p style={{ 
                            margin: 0, 
                            fontWeight: 'bold', 
                            color: bill.status === 'Paid' ? (darkMode ? '#6b7280' : '#9ca3af') : (darkMode ? '#f9fafb' : '#111827'),
                            textDecoration: bill.status === 'Paid' ? 'line-through' : 'none'
                          }}>
                            {bill.type}
                          </p>
                          <p style={{ margin: '5px 0 0 0', color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>
                            Due: {new Date(bill.dueDate).toLocaleDateString()}
                            {bill.status === 'Unpaid' && daysUntil >= 0 && ` (in ${daysUntil} days)`}
                            {isOverdue && ' (OVERDUE!)'}
                          </p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ 
                            margin: 0, 
                            fontWeight: 'bold', 
                            fontSize: '18px',
                            color: bill.status === 'Paid' ? '#10b981' : (isOverdue ? '#ef4444' : '#f97316')
                          }}>
                            ${parseFloat(bill.amount).toFixed(2)}
                          </p>
                          <span style={{
                            fontSize: '12px',
                            background: bill.status === 'Paid' ? '#d1fae5' : 
                                      isOverdue ? '#fee2e2' : '#fef3c7',
                            color: bill.status === 'Paid' ? '#065f46' : 
                                  isOverdue ? '#b91c1c' : '#92400e',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            marginTop: '5px',
                            display: 'inline-block'
                          }}>
                            {bill.status === 'Paid' ? 'Paid' : isOverdue ? 'Overdue' : 'Unpaid'}
                          </span>
                        </div>
                        <button 
                          onClick={() => deleteBill(bill.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '20px'
                          }}
                          title="Delete Bill"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Summary Tab */}
        {activeTab === 'summary' && (
          <div>
            <h2 style={{ margin: '0 0 20px 0', color: darkMode ? '#f9fafb' : '#111827' }}>Monthly Summary</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {/* Overview Card */}
              <div style={styles.card}>
                <h3 style={{ margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '8px', color: darkMode ? '#d1d5db' : '#111827' }}>
                  <TrendingUp size={20} color="#3b82f6" />
                  Financial Overview
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}` }}>
                    <span style={{ color: darkMode ? '#d1d5db' : '#6b7280' }}>Total Income</span>
                    <span style={{ fontWeight: 'bold', color: '#10b981' }}>${income.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}` }}>
                    <span style={{ color: darkMode ? '#d1d5db' : '#6b7280' }}>Expenses</span>
                    <span style={{ fontWeight: 'bold', color: '#ef4444' }}>${totalExpenses.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}` }}>
                    <span style={{ color: darkMode ? '#d1d5db' : '#6b7280' }}>Paid Bills</span>
                    <span style={{ fontWeight: 'bold', color: '#f97316' }}>${totalPaidBills.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}` }}>
                    <span style={{ color: darkMode ? '#d1d5db' : '#6b7280' }}>Total Spent</span>
                    <span style={{ fontWeight: 'bold', color: '#ef4444' }}>${totalSpent.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}` }}>
                    <span style={{ color: darkMode ? '#d1d5db' : '#6b7280' }}>Balance</span>
                    <span style={{ fontWeight: 'bold', color: remaining >= 0 ? '#3b82f6' : '#ef4444' }}>
                      ${remaining.toFixed(2)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: darkMode ? '#d1d5db' : '#6b7280' }}>Savings Rate</span>
                    <span style={{ fontWeight: 'bold' }}>
                      {income > 0 ? ((remaining / income) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Category Breakdown */}
              <div style={styles.card}>
                <h3 style={{ margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '8px', color: darkMode ? '#d1d5db' : '#111827' }}>
                  <PieChart size={20} color="#8b5cf6" />
                  Expenses by Category
                </h3>
                {Object.entries(getCategoryTotals()).length === 0 ? (
                  <p style={{ color: darkMode ? '#9ca3af' : '#6b7280', textAlign: 'center' }}>No expenses to show</p>
                ) : (
                  <div>
                    {Object.entries(getCategoryTotals())
                      .sort((a, b) => b[1] - a[1])
                      .map(([category, amount]) => {
                        const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
                        return (
                          <div key={category} style={{ marginBottom: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                              <span style={{ color: darkMode ? '#d1d5db' : '#111827' }}>{category}</span>
                              <span style={{ fontWeight: 'bold', color: darkMode ? '#f9fafb' : '#111827' }}>
                                ${amount.toFixed(2)} ({percentage.toFixed(0)}%)
                              </span>
                            </div>
                            <div style={{
                              width: '100%',
                              background: darkMode ? '#4b5563' : '#e5e7eb',
                              borderRadius: '4px',
                              height: '8px',
                              overflow: 'hidden'
                            }}>
                              <div
                                style={{
                                  background: '#3b82f6',
                                  height: '100%',
                                  width: `${percentage}%`,
                                  borderRadius: '4px'
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Set Income Modal */}
      {showSetIncome && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={{ margin: '0 0 20px 0', color: darkMode ? '#f9fafb' : '#111827' }}>Set Monthly Income</h3>
            <input
              type="number"
              value={income}
              onChange={(e) => setIncome(parseFloat(e.target.value) || 0)}
              style={styles.input}
              placeholder="Enter monthly income"
              step="0.01"
              min="0"
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => {
                  setShowSetIncome(false);
                }}
                style={{ ...styles.button, flex: 1 }}
              >
                Save
              </button>
              <button
                onClick={() => setShowSetIncome(false)}
                style={{ ...styles.button, background: darkMode ? '#4b5563' : '#e5e7eb', color: darkMode ? '#f9fafb' : '#111827', flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {showAddExpense && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={{ margin: '0 0 20px 0', color: darkMode ? '#f9fafb' : '#111827' }}>Add Expense</h3>
            <label style={{ color: darkMode ? '#d1d5db' : '#6b7280', display: 'block', marginBottom: '5px' }}>Category</label>
            <select
              value={newExpense.category}
              onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
              style={styles.select}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            
            <label style={{ color: darkMode ? '#d1d5db' : '#6b7280', display: 'block', marginBottom: '5px' }}>Amount ($)</label>
            <input
              type="number"
              value={newExpense.amount}
              onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
              style={styles.input}
              placeholder="Enter amount"
              step="0.01"
              min="0"
            />
            
            <label style={{ color: darkMode ? '#d1d5db' : '#6b7280', display: 'block', marginBottom: '5px' }}>Date</label>
            <input
              type="date"
              value={newExpense.date}
              onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
              style={styles.input}
            />
            
            <label style={{ color: darkMode ? '#d1d5db' : '#6b7280', display: 'block', marginBottom: '5px' }}>Note (optional)</label>
            <input
              type="text"
              value={newExpense.note}
              onChange={(e) => setNewExpense({...newExpense, note: e.target.value})}
              style={styles.input}
              placeholder="e.g., Grocery shopping"
            />
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={addExpense}
                style={{ ...styles.button, flex: 1 }}
              >
                Add Expense
              </button>
              <button
                onClick={() => setShowAddExpense(false)}
                style={{ ...styles.button, background: darkMode ? '#4b5563' : '#e5e7eb', color: darkMode ? '#f9fafb' : '#111827', flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Bill Modal */}
      {showAddBill && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={{ margin: '0 0 20px 0', color: darkMode ? '#f9fafb' : '#111827' }}>Add Bill</h3>
            <label style={{ color: darkMode ? '#d1d5db' : '#6b7280', display: 'block', marginBottom: '5px' }}>Bill Type</label>
            <select
              value={newBill.type}
              onChange={(e) => setNewBill({...newBill, type: e.target.value})}
              style={styles.select}
            >
              {billTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            
            <label style={{ color: darkMode ? '#d1d5db' : '#6b7280', display: 'block', marginBottom: '5px' }}>Amount ($)</label>
            <input
              type="number"
              value={newBill.amount}
              onChange={(e) => setNewBill({...newBill, amount: e.target.value})}
              style={styles.input}
              placeholder="Enter amount"
              step="0.01"
              min="0"
            />
            
            <label style={{ color: darkMode ? '#d1d5db' : '#6b7280', display: 'block', marginBottom: '5px' }}>Due Date</label>
            <input
              type="date"
              value={newBill.dueDate}
              onChange={(e) => setNewBill({...newBill, dueDate: e.target.value})}
              style={styles.input}
            />
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={addBill}
                style={{ ...styles.button, ...styles.buttonSecondary, flex: 1 }}
              >
                Add Bill
              </button>
              <button
                onClick={() => setShowAddBill(false)}
                style={{ ...styles.button, background: darkMode ? '#4b5563' : '#e5e7eb', color: darkMode ? '#f9fafb' : '#111827', flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;