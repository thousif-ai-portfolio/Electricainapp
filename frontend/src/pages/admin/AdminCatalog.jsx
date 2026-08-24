import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';
import { SkeletonTable } from '../../components/Skeleton.jsx';

const EMPTY_SERVICE = {
  id: null,
  categoryId: '',
  serviceName: '',
  description: '',
  basePrice: '',
  durationMinutes: '',
};

export default function AdminCatalog() {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [newCategory, setNewCategory] = useState({ categoryName: '', description: '' });
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
  const editingService = serviceForm.id != null;

  function load() {
    setLoading(true);
    Promise.all([api.get('/api/admin/categories'), api.get('/api/admin/services')])
      .then(([cats, svcs]) => {
        setCategories(cats.data);
        setServices(svcs.data);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  // ----- Categories -----
  async function createCategory(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/api/admin/categories', newCategory);
      setNewCategory({ categoryName: '', description: '' });
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not create category.'));
    }
  }

  async function deleteCategory(id) {
    setError('');
    try {
      await api.delete(`/api/admin/categories/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not delete category.'));
    }
  }

  // ----- Services -----
  function editService(s) {
    setServiceForm({
      id: s.id,
      categoryId: s.categoryId,
      serviceName: s.serviceName,
      description: s.description ?? '',
      basePrice: s.basePrice,
      durationMinutes: s.durationMinutes ?? '',
    });
  }

  async function saveService(e) {
    e.preventDefault();
    setError('');
    const payload = {
      categoryId: Number(serviceForm.categoryId),
      serviceName: serviceForm.serviceName,
      description: serviceForm.description,
      basePrice: Number(serviceForm.basePrice),
      durationMinutes: serviceForm.durationMinutes === '' ? null : Number(serviceForm.durationMinutes),
    };
    try {
      if (editingService) {
        await api.put(`/api/admin/services/${serviceForm.id}`, payload);
      } else {
        await api.post('/api/admin/services', payload);
      }
      setServiceForm(EMPTY_SERVICE);
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not save service.'));
    }
  }

  async function deleteService(id) {
    setError('');
    try {
      await api.delete(`/api/admin/services/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not delete service.'));
    }
  }

  if (loading) return <SkeletonTable rows={6} columns={5} />;

  return (
    <div>
      {error && <p className="error">{error}</p>}

      <div className="two-col">
        {/* Categories */}
        <div>
          <h3 className="section-title">Categories</h3>
          <table className="table">
            <thead><tr><th>Name</th><th>Active</th><th></th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} className={c.isActive ? '' : 'row-inactive'}>
                  <td>{c.categoryName}</td>
                  <td>{c.isActive ? 'Yes' : 'No'}</td>
                  <td>
                    {c.isActive && (
                      <button className="btn-link danger" onClick={() => deleteCategory(c.id)}>
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <form onSubmit={createCategory} className="card form-card">
            <h4>Add category</h4>
            <label>Name
              <input value={newCategory.categoryName}
                     onChange={(e) => setNewCategory({ ...newCategory, categoryName: e.target.value })}
                     required />
            </label>
            <label>Description
              <input value={newCategory.description}
                     onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} />
            </label>
            <button className="btn" type="submit">Add category</button>
          </form>
        </div>

        {/* Services */}
        <div>
          <h3 className="section-title">Services</h3>
          <table className="table">
            <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Active</th><th></th></tr></thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id} className={s.isActive ? '' : 'row-inactive'}>
                  <td>{s.serviceName}</td>
                  <td>{s.categoryName}</td>
                  <td>₹{s.basePrice}</td>
                  <td>{s.isActive ? 'Yes' : 'No'}</td>
                  <td>
                    <button className="btn-link" onClick={() => editService(s)}>Edit</button>
                    {s.isActive && (
                      <>
                        {' · '}
                        <button className="btn-link danger" onClick={() => deleteService(s.id)}>
                          Deactivate
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <form onSubmit={saveService} className="card form-card">
            <h4>{editingService ? 'Edit service' : 'Add service'}</h4>
            <label>Category
              <select value={serviceForm.categoryId}
                      onChange={(e) => setServiceForm({ ...serviceForm, categoryId: e.target.value })}
                      required>
                <option value="">Select…</option>
                {categories.filter((c) => c.isActive).map((c) => (
                  <option key={c.id} value={c.id}>{c.categoryName}</option>
                ))}
              </select>
            </label>
            <label>Name
              <input value={serviceForm.serviceName}
                     onChange={(e) => setServiceForm({ ...serviceForm, serviceName: e.target.value })}
                     required />
            </label>
            <label>Description
              <input value={serviceForm.description}
                     onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} />
            </label>
            <label>Base price (₹)
              <input type="number" min="1" step="0.01" value={serviceForm.basePrice}
                     onChange={(e) => setServiceForm({ ...serviceForm, basePrice: e.target.value })}
                     required />
            </label>
            <label>Duration (minutes)
              <input type="number" min="1" value={serviceForm.durationMinutes}
                     onChange={(e) => setServiceForm({ ...serviceForm, durationMinutes: e.target.value })} />
            </label>
            <div className="actions">
              <button className="btn" type="submit">{editingService ? 'Save changes' : 'Add service'}</button>
              {editingService && (
                <button type="button" className="btn btn-secondary"
                        onClick={() => setServiceForm(EMPTY_SERVICE)}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
