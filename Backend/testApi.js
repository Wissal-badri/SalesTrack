import axios from 'axios';

async function testApi() {
  try {
    const res = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@salestrack.com',
      password: 'admin123'
    });
    const token = res.data.token;

    const stats = await axios.get('http://localhost:5000/api/dashboard/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Success:', stats.data);
  } catch (err) {
    console.error('Error fetching stats:', err.response ? err.response.data : err.message);
  }
}
testApi();
