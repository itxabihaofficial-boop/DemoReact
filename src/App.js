import React, { useState, useEffect } from 'react';

const App = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, setCurrentUser] = useState({ id: null, name: '', email: '', city: '' });

  useEffect(() => {
    fetch('https://jsonplaceholder.typicode.com/users')
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        const formatted = data.map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          city: u.address.city
        }));
        setUsers(formatted);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleAddOrUpdate = (e) => {
    e.preventDefault();
    if (isEditing) {
      setUsers(users.map(u => (u.id === currentUser.id ? currentUser : u)));
      setIsEditing(false);
    } else {
      setUsers([...users, { ...currentUser, id: Date.now() }]);
    }
    setCurrentUser({ id: null, name: '', email: '', city: '' });
  };

  const deleteUser = (id) => {
    if (window.confirm("Delete this user?")) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCity = cityFilter === '' || user.city === cityFilter;
    return matchesSearch && matchesCity;
  });

  if (loading) return <div className="container mt-5 text-center"><h3>Loading...</h3></div>;
  if (error) return <div className="container mt-5 alert alert-danger">{error}</div>;

  return (
    <div className="container mt-5">
      <h1 className="mb-4 text-primary">User Management System</h1>

      {/* --- Search & Filters --- */}
      <div className="row g-3 mb-4 bg-light p-3 border rounded">
        <div className="col-md-6">
          <input 
            type="text" 
            className="form-control" 
            placeholder="Search by name..." 
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <select className="form-select" onChange={(e) => setCityFilter(e.target.value)}>
            <option value="">All Cities (Filter)</option>
            {[...new Set(users.map(u => u.city))].map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>
      </div>

      {/* --- CRUD Form --- */}
      <div className="card mb-5 shadow-sm">
        <div className="card-body">
          <h5 className="card-title">{isEditing ? 'Edit User' : 'Add New User'}</h5>
          <form onSubmit={handleAddOrUpdate} className="row g-3">
            <div className="col-md-4">
              <input required className="form-control" placeholder="Name" value={currentUser.name} 
                onChange={e => setCurrentUser({...currentUser, name: e.target.value})} />
            </div>
            <div className="col-md-4">
              <input required type="email" className="form-control" placeholder="Email" value={currentUser.email} 
                onChange={e => setCurrentUser({...currentUser, email: e.target.value})} />
            </div>
            <div className="col-md-4">
              <input required className="form-control" placeholder="City" value={currentUser.city} 
                onChange={e => setCurrentUser({...currentUser, city: e.target.value})} />
            </div>
            <div className="col-12">
              <button className={`btn ${isEditing ? 'btn-warning' : 'btn-success'}`}>
                {isEditing ? 'Update User' : 'Create User'}
              </button>
              {isEditing && <button className="btn btn-link" onClick={() => {setIsEditing(false); setCurrentUser({id:null, name:'', email:'', city:''})}}>Cancel</button>}
            </div>
          </form>
        </div>
      </div>

      {/* --- Data Table --- */}
      <div className="table-responsive">
        <table className="table table-hover align-middle shadow-sm">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>City</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.city}</td>
                <td className="text-center">
                  <button onClick={() => {setIsEditing(true); setCurrentUser(user)}} className="btn btn-sm btn-outline-primary me-2">Edit</button>
                  <button onClick={() => deleteUser(user.id)} className="btn btn-sm btn-outline-danger">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredUsers.length === 0 && <div className="text-center p-4">No results found.</div>}
      </div>
    </div>
  );
};

export default App;