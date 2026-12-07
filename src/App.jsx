import { Navigate, Route, Routes } from 'react-router-dom';
import PhoneFrame from './components/PhoneFrame.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import { useApp } from './context/AppContext.jsx';
import Welcome from './pages/Welcome.jsx';
import NotFound from './pages/NotFound.jsx';
import PlayerLayout from './pages/player/PlayerLayout.jsx';
import PlayerHome from './pages/player/Home.jsx';
import Discover from './pages/player/Discover.jsx';
import EventDetails from './pages/player/EventDetails.jsx';
import BookingFlow from './pages/player/BookingFlow.jsx';
import MyBookings from './pages/player/MyBookings.jsx';
import PlayerNotifications from './pages/player/Notifications.jsx';
import PlayerProfile from './pages/player/Profile.jsx';
import Skills from './pages/player/Skills.jsx';
import Quiz from './pages/player/Quiz.jsx';
import Assistant from './pages/player/Assistant.jsx';
import OrganizerLayout from './pages/organizer/OrganizerLayout.jsx';
import Dashboard from './pages/organizer/Dashboard.jsx';
import ManageEvents from './pages/organizer/ManageEvents.jsx';
import EventForm from './pages/organizer/EventForm.jsx';
import OrganizerEventDetails from './pages/organizer/OrganizerEventDetails.jsx';
import Requests from './pages/organizer/Requests.jsx';
import OrganizerNotifications from './pages/organizer/Notifications.jsx';
import OrganizerProfile from './pages/organizer/Profile.jsx';

function RoleGate({ role: required, children }) {
  const { role } = useApp();
  if (!role) return <Navigate to="/" replace />;
  if (role !== required) return <Navigate to={role === 'player' ? '/player' : '/organizer'} replace />;
  return children;
}

export default function App() {
  const { role } = useApp();
  return (
    <PhoneFrame>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={role ? <Navigate to={`/${role}`} replace /> : <Welcome />} />
        <Route path="/player" element={<RoleGate role="player"><PlayerLayout /></RoleGate>}>
          <Route index element={<PlayerHome />} />
          <Route path="discover" element={<Discover />} />
          <Route path="event/:id" element={<EventDetails />} />
          <Route path="book/:id" element={<BookingFlow />} />
          <Route path="bookings" element={<MyBookings />} />
          <Route path="notifications" element={<PlayerNotifications />} />
          <Route path="skills" element={<Skills />} />
          <Route path="quiz/:sport" element={<Quiz />} />
          <Route path="profile" element={<PlayerProfile />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="*" element={<NotFound home="/player" />} />
        </Route>
        <Route path="/organizer" element={<RoleGate role="organizer"><OrganizerLayout /></RoleGate>}>
          <Route index element={<Dashboard />} />
          <Route path="events" element={<ManageEvents />} />
          <Route path="create" element={<EventForm />} />
          <Route path="event/:id" element={<OrganizerEventDetails />} />
          <Route path="event/:id/edit" element={<EventForm />} />
          <Route path="requests" element={<Requests />} />
          <Route path="notifications" element={<OrganizerNotifications />} />
          <Route path="profile" element={<OrganizerProfile />} />
          <Route path="*" element={<NotFound home="/organizer" />} />
        </Route>
        <Route path="*" element={<NotFound home="/" />} />
      </Routes>
    </PhoneFrame>
  );
}
