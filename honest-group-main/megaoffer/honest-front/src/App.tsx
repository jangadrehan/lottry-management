// import { BrowserRouter } from 'react-router-dom';
// import { LangProvider } from './hooks/useLang';
// import { AuthProvider } from './context/AuthContext';
// import Layout from './layout/MainLayout';
// import AppRoutes from './routes/AllRoute';
// import './scss/global.scss';
// import './index.css';

// export default function App() {
//   return (

//     <LangProvider>
//       <AuthProvider>
//         <Layout>
//           <AppRoutes />
//         </Layout>
//       </AuthProvider>
//     </LangProvider>
//   );
// }



import { BrowserRouter } from 'react-router-dom';
import { LangProvider } from './hooks/useLang';
import { AuthProvider } from './context/AuthContext';
import Layout from './layout/MainLayout';
import AppRoutes from './routes/AllRoute';
import MaintenancePage from './components/Maintenancepage';
import './scss/global.scss';
import './index.css';
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function App() {
  const [maintenance, setMaintenance] = useState<boolean>(false);

  useEffect(() => {
    // ✅ Vite mein import.meta.env use hota hai
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    if (apiUrl) {
      axios
        .get(`${apiUrl}/public/maintenance-status`)
        .then((res) => {
          if (res.data?.maintenance) {
            setMaintenance(true);
          }
        })
        .catch((err) => {
          console.error("Maintenance Check Error:", err);
        });
    }
  }, []);

  // Maintenance mode is ON — show the page, no layout/auth needed
  if (maintenance) return <MaintenancePage />;

  return (
    <LangProvider>
      <AuthProvider>
        <Layout>
          <AppRoutes />
        </Layout>
      </AuthProvider>
    </LangProvider>
  );
}