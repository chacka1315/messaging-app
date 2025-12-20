import App from './App';
import ErrorPage from './features/error/ErrorPage';
import Home from './features/home/Home';
import Profile from './features/profile/Profile';
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import CurrentUserProvider from './features/auth/CurrentUserProvider';
import Users from './features/users/Users';
import Concersation from './features/conversation/Conversation';

const routes = [
  {
    path: '/',
    element: (
      <CurrentUserProvider>
        <App />
      </CurrentUserProvider>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      { path: 'profile/:profileId', element: <Profile /> },

      { path: 'users', element: <Users /> },
    ],
  },
  {
    path: '/login',
    element: (
      <CurrentUserProvider>
        <Login />
      </CurrentUserProvider>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/register',
    element: <Register />,
    errorElement: <ErrorPage />,
  },
];

export default routes;
