import React, { useState } from 'react';
import { Calendar, MapPin, DollarSign, Users, Plus, Trash2, X } from 'lucide-react';

const TripPlanner = () => {
  const [trips, setTrips] = useState([
    {
      id: 1,
      name: 'Tokyo Adventure',
      destination: 'Tokyo, Japan',
      startDate: '2025-12-01',
      endDate: '2025-12-10',
      collaborators: ['you@email.com', 'friend@email.com'],
      activities: [
        { id: 1, day: 1, name: 'Visit Senso-ji Temple', time: '10:00', location: 'Asakusa', cost: 0 },
        { id: 2, day: 1, name: 'Dinner at Ramen Street', time: '19:00', location: 'Tokyo Station', cost: 15 },
        { id: 3, day: 2, name: 'Tokyo Skytree', time: '14:00', location: 'Sumida', cost: 25 }
      ],
      expenses: [
        { id: 1, description: 'Hotel (3 nights)', amount: 450, paidBy: 'you@email.com', splitBetween: ['you@email.com', 'friend@email.com'] },
        { id: 2, description: 'Airport transfer', amount: 60, paidBy: 'friend@email.com', splitBetween: ['you@email.com', 'friend@email.com'] }
      ]
    }
  ]);
  
  const [activeTrip, setActiveTrip] = useState(null);
  const [activeView, setActiveView] = useState('trips');
  const [showNewTripModal, setShowNewTripModal] = useState(false);
  const [showNewActivityModal, setShowNewActivityModal] = useState(false);
  const [showNewExpenseModal, setShowNewExpenseModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  
  const [newTrip, setNewTrip] = useState({
    name: '',
    destination: '',
    startDate: '',
    endDate: ''
  });
  
  const [newActivity, setNewActivity] = useState({
    day: 1,
    name: '',
    time: '',
    location: '',
    cost: 0
  });
  
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: 0,
    paidBy: '',
    splitBetween: []
  });
  
  const [inviteEmail, setInviteEmail] = useState('');

  const createTrip = () => {
    const trip = {
      id: Date.now(),
      ...newTrip,
      collaborators: ['you@email.com'],
      activities: [],
      expenses: []
    };
    setTrips([...trips, trip]);
    setNewTrip({ name: '', destination: '', startDate: '', endDate: '' });
    setShowNewTripModal(false);
  };

  const deleteTrip = (id) => {
    setTrips(trips.filter(t => t.id !== id));
    if (activeTrip?.id === id) {
      setActiveTrip(null);
      setActiveView('trips');
    }
  };

  const addActivity = () => {
    const activity = {
      id: Date.now(),
      ...newActivity,
      cost: parseFloat(newActivity.cost)
    };
    const updated = trips.map(t => 
      t.id === activeTrip.id 
        ? { ...t, activities: [...t.activities, activity] }
        : t
    );
    setTrips(updated);
    setActiveTrip(updated.find(t => t.id === activeTrip.id));
    setNewActivity({ day: 1, name: '', time: '', location: '', cost: 0 });
    setShowNewActivityModal(false);
  };

  const deleteActivity = (activityId) => {
    const updated = trips.map(t => 
      t.id === activeTrip.id 
        ? { ...t, activities: t.activities.filter(a => a.id !== activityId) }
        : t
    );
    setTrips(updated);
    setActiveTrip(updated.find(t => t.id === activeTrip.id));
  };

  const addExpense = () => {
    const expense = {
      id: Date.now(),
      ...newExpense,
      amount: parseFloat(newExpense.amount)
    };
    const updated = trips.map(t => 
      t.id === activeTrip.id 
        ? { ...t, expenses: [...t.expenses, expense] }
        : t
    );
    setTrips(updated);
    setActiveTrip(updated.find(t => t.id === activeTrip.id));
    setNewExpense({ description: '', amount: 0, paidBy: '', splitBetween: [] });
    setShowNewExpenseModal(false);
  };

  const deleteExpense = (expenseId) => {
    const updated = trips.map(t => 
      t.id === activeTrip.id 
        ? { ...t, expenses: t.expenses.filter(e => e.id !== expenseId) }
        : t
    );
    setTrips(updated);
    setActiveTrip(updated.find(t => t.id === activeTrip.id));
  };

  const inviteCollaborator = () => {
    if (inviteEmail && !activeTrip.collaborators.includes(inviteEmail)) {
      const updated = trips.map(t => 
        t.id === activeTrip.id 
          ? { ...t, collaborators: [...t.collaborators, inviteEmail] }
          : t
      );
      setTrips(updated);
      setActiveTrip(updated.find(t => t.id === activeTrip.id));
      setInviteEmail('');
      setShowInviteModal(false);
    }
  };

  const calculateExpenseSummary = () => {
    if (!activeTrip) return {};
    const summary = {};
    activeTrip.collaborators.forEach(c => summary[c] = { paid: 0, owes: 0 });
    
    activeTrip.expenses.forEach(exp => {
      summary[exp.paidBy].paid += exp.amount;
      const splitAmount = exp.amount / exp.splitBetween.length;
      exp.splitBetween.forEach(person => {
        summary[person].owes += splitAmount;
      });
    });
    
    return summary;
  };

  const getDayCount = () => {
    if (!activeTrip) return 0;
    const start = new Date(activeTrip.startDate);
    const end = new Date(activeTrip.endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  };

  const groupActivitiesByDay = () => {
    if (!activeTrip) return {};
    const grouped = {};
    activeTrip.activities.forEach(activity => {
      if (!grouped[activity.day]) grouped[activity.day] = [];
      grouped[activity.day].push(activity);
    });
    return grouped;
  };

  const Modal = ({ show, onClose, title, children }) => {
    if (!show) return null;
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1050,
        padding: '1rem'
      }}>
        <div className="bg-white rounded" style={{ maxWidth: '500px', width: '100%' }}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              {children}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (activeView === 'trips' || !activeTrip) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
        
        <div className="container py-5">
          <div className="d-flex justify-content-between align-items-center mb-5">
            <h1 className="display-4 fw-bold text-white">My Trips</h1>
            <button 
              onClick={() => setShowNewTripModal(true)}
              className="btn btn-light btn-lg"
            >
              <Plus size={20} className="me-2" /> New Trip
            </button>
          </div>

          <div className="row g-4">
            {trips.map(trip => (
              <div key={trip.id} className="col-md-6 col-lg-4">
                <div className="card h-100 shadow-lg">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h5 className="card-title fw-bold">{trip.name}</h5>
                      <button 
                        onClick={() => deleteTrip(trip.id)}
                        className="btn btn-sm btn-outline-danger"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    <div className="mb-3">
                      <div className="d-flex align-items-center mb-2">
                        <MapPin size={18} className="me-2 text-primary" />
                        <span>{trip.destination}</span>
                      </div>
                      <div className="d-flex align-items-center mb-2">
                        <Calendar size={18} className="me-2 text-primary" />
                        <small>{trip.startDate} to {trip.endDate}</small>
                      </div>
                      <div className="d-flex align-items-center">
                        <Users size={18} className="me-2 text-primary" />
                        <span>{trip.collaborators.length} traveler{trip.collaborators.length > 1 ? 's' : ''}</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        setActiveTrip(trip);
                        setActiveView('itinerary');
                      }}
                      className="btn btn-primary w-100"
                    >
                      View Trip
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Modal show={showNewTripModal} onClose={() => setShowNewTripModal(false)} title="Create New Trip">
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Trip name"
                value={newTrip.name}
                onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Destination"
                value={newTrip.destination}
                onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={newTrip.startDate}
                onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-control"
                value={newTrip.endDate}
                onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
              />
            </div>
            <button 
              onClick={createTrip}
              className="btn btn-primary w-100"
            >
              Create Trip
            </button>
          </Modal>
        </div>
      </div>
    );
  }

  const activitiesByDay = groupActivitiesByDay();
  const expenseSummary = calculateExpenseSummary();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
      
      <div className="bg-white shadow-sm">
        <div className="container py-4">
          <button 
            onClick={() => {
              setActiveTrip(null);
              setActiveView('trips');
            }}
            className="btn btn-link text-primary mb-3 p-0"
          >
            ← Back to Trips
          </button>
          
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="h2 fw-bold mb-1">{activeTrip.name}</h1>
              <p className="text-muted mb-0">{activeTrip.destination}</p>
            </div>
            <button
              onClick={() => setShowInviteModal(true)}
              className="btn btn-success"
            >
              <Users size={18} className="me-2" /> Invite
            </button>
          </div>
          
          <ul className="nav nav-tabs">
            <li className="nav-item">
              <button 
                onClick={() => setActiveView('itinerary')}
                className={`nav-link ${activeView === 'itinerary' ? 'active' : ''}`}
              >
                Itinerary
              </button>
            </li>
            <li className="nav-item">
              <button 
                onClick={() => setActiveView('expenses')}
                className={`nav-link ${activeView === 'expenses' ? 'active' : ''}`}
              >
                Expenses
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="container py-4">
        {activeView === 'itinerary' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="h3 fw-bold">Day by Day</h2>
              <button 
                onClick={() => setShowNewActivityModal(true)}
                className="btn btn-primary"
              >
                <Plus size={18} className="me-2" /> Add Activity
              </button>
            </div>

            {Array.from({ length: getDayCount() }, (_, i) => i + 1).map(day => (
              <div key={day} className="mb-4">
                <h3 className="h5 fw-bold text-primary mb-3">Day {day}</h3>
                <div className="row g-3">
                  {(activitiesByDay[day] || []).map(activity => (
                    <div key={activity.id} className="col-12">
                      <div className="card shadow-sm">
                        <div className="card-body">
                          <div className="d-flex justify-content-between">
                            <div className="flex-grow-1">
                              <div className="d-flex align-items-center mb-2">
                                <span className="badge bg-primary me-2">{activity.time}</span>
                                <h5 className="mb-0">{activity.name}</h5>
                              </div>
                              <div className="d-flex gap-3 text-muted small">
                                <div className="d-flex align-items-center">
                                  <MapPin size={16} className="me-1" />
                                  <span>{activity.location}</span>
                                </div>
                                {activity.cost > 0 && (
                                  <div className="d-flex align-items-center">
                                    <DollarSign size={16} className="me-1" />
                                    <span>${activity.cost}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <button 
                              onClick={() => deleteActivity(activity.id)}
                              className="btn btn-sm btn-outline-danger"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!activitiesByDay[day] || activitiesByDay[day].length === 0) && (
                    <div className="col-12">
                      <div className="card shadow-sm">
                        <div className="card-body text-center text-muted">
                          No activities planned for this day
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            <Modal show={showNewActivityModal} onClose={() => setShowNewActivityModal(false)} title="Add Activity">
              <div className="mb-3">
                <label className="form-label">Day</label>
                <select
                  className="form-select"
                  value={newActivity.day}
                  onChange={(e) => setNewActivity({ ...newActivity, day: parseInt(e.target.value) })}
                >
                  {Array.from({ length: getDayCount() }, (_, i) => i + 1).map(day => (
                    <option key={day} value={day}>Day {day}</option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Activity name"
                  value={newActivity.name}
                  onChange={(e) => setNewActivity({ ...newActivity, name: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Time</label>
                <input
                  type="time"
                  className="form-control"
                  value={newActivity.time}
                  onChange={(e) => setNewActivity({ ...newActivity, time: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Location"
                  value={newActivity.location}
                  onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Cost (optional)"
                  value={newActivity.cost}
                  onChange={(e) => setNewActivity({ ...newActivity, cost: e.target.value })}
                />
              </div>
              <button 
                onClick={addActivity}
                className="btn btn-primary w-100"
              >
                Add Activity
              </button>
            </Modal>
          </div>
        )}

        {activeView === 'expenses' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="h3 fw-bold">Expenses</h2>
              <button 
                onClick={() => setShowNewExpenseModal(true)}
                className="btn btn-primary"
              >
                <Plus size={18} className="me-2" /> Add Expense
              </button>
            </div>

            <div className="card shadow-sm mb-4">
              <div className="card-body">
                <h3 className="h5 fw-bold mb-3">Summary</h3>
                {Object.entries(expenseSummary).map(([person, data]) => (
                  <div key={person} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <span className="fw-semibold">{person}</span>
                    <div className="text-end">
                      <div className="small text-muted">Paid: ${data.paid.toFixed(2)}</div>
                      <div className="small text-muted">Owes: ${data.owes.toFixed(2)}</div>
                      <div className={`fw-bold ${data.paid - data.owes >= 0 ? 'text-success' : 'text-danger'}`}>
                        {data.paid - data.owes >= 0 ? '+' : ''}{(data.paid - data.owes).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="row g-3">
              {activeTrip.expenses.map(expense => (
                <div key={expense.id} className="col-12">
                  <div className="card shadow-sm">
                    <div className="card-body">
                      <div className="d-flex justify-content-between">
                        <div className="flex-grow-1">
                          <h5 className="mb-2">{expense.description}</h5>
                          <div className="small text-muted">
                            <div>Amount: ${expense.amount.toFixed(2)}</div>
                            <div>Paid by: {expense.paidBy}</div>
                            <div>Split between: {expense.splitBetween.join(', ')}</div>
                          </div>
                        </div>
                        <button 
                          onClick={() => deleteExpense(expense.id)}
                          className="btn btn-sm btn-outline-danger"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {activeTrip.expenses.length === 0 && (
                <div className="col-12">
                  <div className="card shadow-sm">
                    <div className="card-body text-center text-muted">
                      No expenses recorded yet
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Modal show={showNewExpenseModal} onClose={() => setShowNewExpenseModal(false)} title="Add Expense">
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Description"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Amount"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Who paid?</label>
                <select
                  className="form-select"
                  value={newExpense.paidBy}
                  onChange={(e) => setNewExpense({ ...newExpense, paidBy: e.target.value })}
                >
                  <option value="">Select person...</option>
                  {activeTrip.collaborators.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Split between:</label>
                {activeTrip.collaborators.map(c => (
                  <div key={c} className="form-check">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id={`split-${c}`}
                      checked={newExpense.splitBetween.includes(c)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setNewExpense({ ...newExpense, splitBetween: [...newExpense.splitBetween, c] });
                        } else {
                          setNewExpense({ ...newExpense, splitBetween: newExpense.splitBetween.filter(p => p !== c) });
                        }
                      }}
                    />
                    <label className="form-check-label" htmlFor={`split-${c}`}>
                      {c}
                    </label>
                  </div>
                ))}
              </div>
              <button 
                onClick={addExpense}
                className="btn btn-primary w-100"
              >
                Add Expense
              </button>
            </Modal>
          </div>
        )}

        <Modal show={showInviteModal} onClose={() => setShowInviteModal(false)} title="Invite Collaborator">
          <div className="mb-3">
            <label className="form-label fw-semibold">Current travelers:</label>
            {activeTrip.collaborators.map(c => (
              <div key={c} className="d-flex align-items-center mb-2">
                <Users size={16} className="me-2 text-primary" />
                <span>{c}</span>
              </div>
            ))}
          </div>
          <div className="mb-3">
            <input
              type="email"
              className="form-control"
              placeholder="Email address"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <button 
            onClick={inviteCollaborator}
            className="btn btn-success w-100"
          >
            Send Invite
          </button>
        </Modal>
      </div>
    </div>
  );
};

export default TripPlanner;