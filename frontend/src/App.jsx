
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import Overview from "./pages/Overview";

function ComingSoon({ title }) {
  return (
    <section>
      <div className="page-heading">
        <p className="page-eyebrow">Your workspace</p>
        <h1 className="heading-xl">{title}</h1>
      </div>

      <div className="workspace-empty">
        <h2>{title}</h2>
        <p>This section is currently under development.</p>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<Overview />} />

          <Route
            path="contracts"
            element={<ComingSoon title="Contracts" />}
          />

          <Route
            path="payments"
            element={<ComingSoon title="Payments" />}
          />

          <Route
            path="deposits"
            element={<ComingSoon title="Deposits" />}
          />

          <Route
            path="disputes"
            element={<ComingSoon title="Disputes" />}
          />

          <Route
            path="activity"
            element={<ComingSoon title="Activity" />}
          />

          <Route
            path="settings"
            element={<ComingSoon title="Settings" />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
